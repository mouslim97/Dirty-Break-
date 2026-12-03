import test from 'node:test';
import assert from 'node:assert/strict';
import {
  activateBreakPass,
  buildEventsCsv,
  cancelBreakPass,
  cancelReservation,
  chooseCampus,
  confirmPickup,
  createInitialState,
  deriveCrmMetrics,
  expireReservationIfNeeded,
  filterDishes,
  formatCountdown,
  getDishPricing,
  getDishStock,
  joinPrimaFila,
  normalizeStockByCampus,
  reserveDish,
  restockCampus,
  RESERVATION_DURATION_MS,
} from './dirtyBreakLogic.ts';
import { CLASSIC_DISHES, TREND_DISH } from '../data/menuData.ts';

test('dietary filtering matches Halal, Senza glutine, and Vegetariano accurately', () => {
  assert.equal(filterDishes(CLASSIC_DISHES, 'all').length, 5);
  assert.deepEqual(
    filterDishes(CLASSIC_DISHES, 'halal').map((d) => d.id),
    ['lasagna', 'burger', 'burrito']
  );
  assert.deepEqual(
    filterDishes(CLASSIC_DISHES, 'gf').map((d) => d.id),
    ['dubai-pancakes']
  );
  assert.deepEqual(
    filterDishes(CLASSIC_DISHES, 'veg').map((d) => d.id),
    ['mac', 'dubai-pancakes']
  );
});

test('normalizeStockByCampus migrates legacy bowl stock to dubai-pancakes for installed PWA users', () => {
  const migrated = normalizeStockByCampus({
    'Politecnico – Leonardo': { lasagna: 5, burger: 4, burrito: 6, mac: 3, bowl: 2, 'trend-drop': 2 },
  });
  assert.equal(migrated['Politecnico – Leonardo']['dubai-pancakes'], 2);
  assert.equal(migrated['Politecnico – Leonardo'].bowl, undefined);
  assert.equal(migrated['Milano-Bicocca']['dubai-pancakes'], 5);
});

test('Prima Fila signup unlocks 3.45 EUR on first Classic meal, then reverts to 6.90 EUR', () => {
  let state = createInitialState();
  const lasagna = CLASSIC_DISHES[0];

  assert.equal(getDishPricing(state, lasagna).numericPrice, 6.9);

  state = joinPrimaFila(state, 'Milano-Bicocca', '2026-12-02T10:00:00.000Z');
  assert.equal(state.lead, true);
  assert.equal(state.campus, 'Milano-Bicocca');
  assert.equal(getDishPricing(state, lasagna).numericPrice, 3.45);
  assert.equal(state.notifications[0].channel, 'Email Benvenuto (Demo)');

  const res1 = reserveDish(state, 'lasagna', 1_000_000);
  assert.equal(res1.error, undefined);
  assert.equal(res1.state.order?.price, 3.45);
  assert.equal(res1.state.order?.pickupCode, 'DB-DEMO-01');

  const pick1 = confirmPickup(res1.state, 1_000_500);
  assert.equal(pick1.error, undefined);
  assert.equal(pick1.state.purchases, 1);
  assert.equal(pick1.state.primaFilaRedeemed, true);
  assert.equal(pick1.state.orderHistory.length, 1);
  assert.equal(pick1.state.orderHistory[0].status, 'ritirato');

  // Stock at Milano-Bicocca decremented by 1
  assert.equal(getDishStock(pick1.state, 'lasagna', 'Milano-Bicocca'), 3);

  // Subsequent Classic purchase returns to 6.90 EUR
  assert.equal(getDishPricing(pick1.state, lasagna).numericPrice, 6.9);
});

test('Double reservation guard and campus lock while reservation is active', () => {
  let state = createInitialState();
  const res = reserveDish(state, 'burger', 5_000);
  state = res.state;

  const campusAttempt = chooseCampus(state, 'Milano-Bicocca');
  assert.equal(campusAttempt.error, 'active_reservation');
  assert.equal(campusAttempt.state.campus, 'Politecnico – Leonardo');

  const secondReserve = reserveDish(state, 'mac', 6_000);
  assert.equal(secondReserve.error, 'active_reservation');
  assert.equal(secondReserve.state.order?.dishId, 'burger');

  const cancelled = cancelReservation(state, 7_000);
  assert.equal(cancelled.error, undefined);
  assert.equal(cancelled.state.order?.status, 'annullato');

  const campusAfterCancel = chooseCampus(cancelled.state, 'Milano-Bicocca');
  assert.equal(campusAfterCancel.error, undefined);
  assert.equal(campusAfterCancel.state.campus, 'Milano-Bicocca');
});

test('15-minute countdown formatting and expiry blocks late pickup', () => {
  const start = 10_000_000;
  let state = createInitialState();
  state = reserveDish(state, 'burrito', start).state;

  assert.equal(formatCountdown(state.order!.expiry, start), '15:00');
  assert.equal(formatCountdown(state.order!.expiry, start + 65_000), '13:55');

  const latePickup = confirmPickup(state, start + RESERVATION_DURATION_MS);
  assert.equal(latePickup.error, 'expired');
  assert.equal(latePickup.state.order?.status, 'scaduto');
  assert.equal(latePickup.state.purchases, 0);

  // Automatic timer expiry check
  const freshState = reserveDish(createInitialState(), 'mac', start).state;
  const expired = expireReservationIfNeeded(freshState, start + RESERVATION_DURATION_MS + 100);
  assert.equal(expired.order?.status, 'scaduto');
});

test('Break Pass provides 10 credits, unlocks 48h Trend early access, and guards cancellation', () => {
  let state = createInitialState();

  // Trend locked without Break Pass
  const lockedAttempt = reserveDish(state, TREND_DISH.id, 1_000);
  assert.equal(lockedAttempt.error, 'trend_locked');

  state = activateBreakPass(state);
  assert.equal(state.pass, true);
  assert.equal(state.credits, 10);

  // Classic uses 1 credit
  const classicRes = reserveDish(state, 'dubai-pancakes', 2_000).state;
  assert.equal(classicRes.order?.usedCredit, true);
  assert.equal(classicRes.order?.price, 0);

  // Cannot cancel pass while credit reservation is active
  const cancelBlocked = cancelBreakPass(classicRes);
  assert.equal(cancelBlocked.error, 'pass_credit_locked');

  // Complete pickup -> credits drop to 9
  state = confirmPickup(classicRes, 3_000).state;
  assert.equal(state.credits, 9);

  // Trend now unlocked at 8.90 EUR (full price, does not consume Classic credits)
  const trendRes = reserveDish(state, TREND_DISH.id, 4_000);
  assert.equal(trendRes.error, undefined);
  assert.equal(trendRes.state.order?.price, 8.9);
  assert.equal(trendRes.state.order?.usedCredit, false);

  state = confirmPickup(trendRes.state, 5_000).state;
  assert.equal(state.credits, 9);

  // Now pass cancellation works
  const cancelOk = cancelBreakPass(state);
  assert.equal(cancelOk.error, undefined);
  assert.equal(cancelOk.state.pass, false);
  assert.equal(cancelOk.state.credits, 0);
});

test('Out of stock prevention and campus restock', () => {
  let state = createInitialState();
  // Drain trend-drop stock (initial = 2)
  state = activateBreakPass(state);
  state = confirmPickup(reserveDish(state, 'trend-drop', 1_000).state, 1_500).state;
  state = confirmPickup(reserveDish(state, 'trend-drop', 2_000).state, 2_500).state;

  assert.equal(getDishStock(state, 'trend-drop'), 0);
  const soldOutAttempt = reserveDish(state, 'trend-drop', 3_000);
  assert.equal(soldOutAttempt.error, 'out_of_stock');

  state = restockCampus(state);
  assert.equal(getDishStock(state, 'trend-drop'), 2);
});

test('CRM metrics and CSV escaping work accurately', () => {
  let state = createInitialState();
  state = joinPrimaFila(state, 'Politecnico – Leonardo');
  state = reserveDish(state, 'lasagna', 1_000).state;
  state = confirmPickup(state, 2_000).state;
  state = activateBreakPass(state);

  const metrics = deriveCrmMetrics(state);
  assert.equal(metrics.session.signups, 1);
  assert.equal(metrics.session.reservations, 1);
  assert.equal(metrics.session.pickups, 1);
  assert.equal(metrics.session.passActivations, 1);
  assert.equal(metrics.session.simulatedRevenue, 63.35); // 3.45 + 59.90
  assert.equal(metrics.pipeline.every((p) => p.sessionReached), true);

  const csv = buildEventsCsv([
    {
      id: '1',
      time: '2026-12-02T10:00:00.000Z',
      actorId: 'STUDENTE-001',
      event: 'test_"quote"',
      detail: 'a;b',
      campus: 'Politecnico – Leonardo',
    },
  ]);
  assert.ok(csv.includes('"test_""quote"""'));
  assert.ok(csv.includes('"a;b"'));
});
