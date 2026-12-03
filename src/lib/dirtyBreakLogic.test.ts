import test from 'node:test';
import assert from 'node:assert/strict';
import {
  activatePassSessione,
  buildEventsCsv,
  cancelReservation,
  chooseCampus,
  confirmPickup,
  createInitialState,
  deriveCrmMetrics,
  expirePassSessione,
  expireReservationIfNeeded,
  filterDishes,
  formatCountdown,
  getDishPricing,
  getDishStock,
  joinPrimaFila,
  migrateDemoState,
  normalizeStockByCampus,
  PRIORITY_RESERVATION_DURATION_MS,
  reserveDish,
  RESERVATION_DURATION_MS,
  restockCampus,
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

test('Prima Fila signup unlocks 3.45 EUR on first Classic meal, syncs 18-34 + attendance, then reverts to 6.90 EUR', () => {
  let state = createInitialState();
  const lasagna = CLASSIC_DISHES[0];

  assert.equal(getDishPricing(state, lasagna).numericPrice, 6.9);

  state = joinPrimaFila(state, 'Milano-Bicocca', '25-34', 'Bootcamp', '2026-12-02T10:00:00.000Z');
  assert.equal(state.lead, true);
  assert.equal(state.campus, 'Milano-Bicocca');
  assert.equal(state.fasciaEta, '25-34');
  assert.equal(state.tipoDiFrequentazione, 'Bootcamp');
  assert.equal(getDishPricing(state, lasagna).numericPrice, 3.45);
  assert.equal(state.notifications[0].channel, 'Email Benvenuto (Demo)');

  const res1 = reserveDish(state, 'lasagna', 1_000_000);
  assert.equal(res1.error, undefined);
  assert.equal(res1.state.order?.price, 3.45);
  assert.equal(res1.state.order?.reservationMinutes, 15);
  assert.equal(res1.state.order?.pickupCode, 'DB-DEMO-01');

  const pick1 = confirmPickup(res1.state, 1_000_500);
  assert.equal(pick1.error, undefined);
  assert.equal(pick1.state.purchases, 1);
  assert.equal(pick1.state.primaFilaRedeemed, true);
  assert.equal(pick1.state.orderHistory.length, 1);
  assert.equal(pick1.state.orderHistory[0].status, 'ritirato');

  assert.equal(getDishStock(pick1.state, 'lasagna', 'Milano-Bicocca'), 3);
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

test('15-minute standard vs 30-minute Pass Sessione priority countdown and expiry blocks late pickup', () => {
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

  // With Pass Sessione active -> 30-minute priority reservation
  let passState = activatePassSessione(createInitialState());
  passState = reserveDish(passState, 'burrito', start).state;
  assert.equal(passState.order?.reservationMinutes, 30);
  assert.equal(formatCountdown(passState.order!.expiry, start), '30:00');
  // Still valid at 20 minutes
  const stillValid = confirmPickup(passState, start + 20 * 60 * 1000);
  assert.equal(stillValid.error, undefined);
  assert.equal(stillValid.state.credits, 4);
  // Expired at 30 minutes
  const latePriority = reserveDish(passState, 'mac', start).state;
  const expiredPriority = expireReservationIfNeeded(latePriority, start + PRIORITY_RESERVATION_DURATION_MS + 10);
  assert.equal(expiredPriority.order?.status, 'scaduto');
});

test('Pass Sessione provides 5 credits (29.90 EUR), 48h Trend early access (8.90 EUR), expiry & repurchase', () => {
  let state = createInitialState();

  const lockedAttempt = reserveDish(state, TREND_DISH.id, 1_000);
  assert.equal(lockedAttempt.error, 'trend_locked');

  state = activatePassSessione(state);
  assert.equal(state.pass, true);
  assert.equal(state.passStatus, 'Attivo');
  assert.equal(state.credits, 5);
  assert.equal(state.passPurchasesCount, 1);

  // Classic uses 1 credit
  const classicRes = reserveDish(state, 'dubai-pancakes', 2_000).state;
  assert.equal(classicRes.order?.usedCredit, true);
  assert.equal(classicRes.order?.price, 0);
  assert.equal(classicRes.order?.reservationMinutes, 30);

  state = confirmPickup(classicRes, 3_000).state;
  assert.equal(state.credits, 4);

  // Trend unlocked at 8.90 EUR (does not consume Pass credits)
  const trendRes = reserveDish(state, TREND_DISH.id, 4_000);
  assert.equal(trendRes.error, undefined);
  assert.equal(trendRes.state.order?.price, 8.9);
  assert.equal(trendRes.state.order?.usedCredit, false);

  state = confirmPickup(trendRes.state, 5_000).state;
  assert.equal(state.credits, 4);

  // Exhaust remaining 4 credits -> status becomes Esaurito and user can buy new Pass
  state = restockCampus(state);
  for (let i = 0; i < 4; i++) {
    state = reserveDish(state, 'lasagna', 10_000 + i * 1_000).state;
    state = confirmPickup(state, 10_500 + i * 1_000).state;
  }
  assert.equal(state.credits, 0);
  assert.equal(state.pass, false);
  assert.equal(state.passStatus, 'Esaurito');

  // Repurchase new Pass Sessione after exhaustion
  state = activatePassSessione(state);
  assert.equal(state.pass, true);
  assert.equal(state.passStatus, 'Attivo');
  assert.equal(state.credits, 5);
  assert.equal(state.passPurchasesCount, 2);

  // Simulated expiry after 30 days
  state = expirePassSessione(state);
  assert.equal(state.pass, false);
  assert.equal(state.passStatus, 'Scaduto');
});

test('Out of stock prevention and campus restock', () => {
  let state = createInitialState();
  state = activatePassSessione(state);
  state = confirmPickup(reserveDish(state, 'trend-drop', 1_000).state, 1_500).state;
  state = confirmPickup(reserveDish(state, 'trend-drop', 2_000).state, 2_500).state;

  assert.equal(getDishStock(state, 'trend-drop'), 0);
  const soldOutAttempt = reserveDish(state, 'trend-drop', 3_000);
  assert.equal(soldOutAttempt.error, 'out_of_stock');

  state = restockCampus(state);
  assert.equal(getDishStock(state, 'trend-drop'), 2);
});

test('migrateDemoState preserves v2 purchases, orders, and caps legacy pass credits to 5 without data loss', () => {
  const legacyV2 = {
    schemaVersion: 2,
    lead: true,
    leadCampus: 'Milano-Bicocca',
    primaFilaRedeemed: true,
    campus: 'Milano-Bicocca',
    purchases: 2,
    pass: true,
    credits: 8,
    orderSequence: 2,
    orderHistory: [
      {
        id: 'ord-1',
        pickupCode: 'DB-DEMO-01',
        dishId: 'bowl',
        name: 'Loaded Power Bowl',
        isTrend: false,
        campus: 'Milano-Bicocca',
        status: 'ritirato',
        usedCredit: false,
        usedPrimaFilaPromo: true,
        paymentMethod: 'break_pass',
        price: 3.45,
        createdAt: 1000,
        expiry: 2000,
      },
    ],
    crm: {
      schemaVersion: 2,
      demoDate: '2027-03-10',
      contacts: [
        {
          id: 'luca.ferraro@esempio.it',
          email: 'luca.ferraro@esempio.it',
          contactCode: 'DB-01',
          firstName: 'Luca',
          lastName: 'Ferraro',
          ateneo: 'Politecnico - Leonardo',
          tipoDiCorso: 'Triennale',
          canaleDiProvenienza: 'TikTok Ads',
          codiceMetaPrezzoAttivato: true,
          numeroAcquisti: 7,
          contenutiVisti: ['Menu Classic', 'Break Pass'],
          lifecycleStage: 'Customer',
          iscrittoPrimaFila: true,
          appAttivata: true,
          prenotazioneAttiva: false,
          codiceMetaPrezzoUsato: true,
          dataPrimoAcquisto: '2027-03-01',
          dataSecondoAcquisto: '2027-03-05',
          dataUltimoAcquisto: '2027-03-10',
          acquistiClassic30Giorni: 6,
          statoBreakPass: 'Attivo',
          pastiResidui: 9,
          dataRinnovoBreakPass: '2027-04-09',
          recordDemo: true,
        },
      ],
    },
  };

  const migrated = migrateDemoState(legacyV2);
  assert.equal(migrated.schemaVersion, 3);
  assert.equal(migrated.purchases, 2);
  assert.equal(migrated.pass, true);
  assert.equal(migrated.passStatus, 'Attivo');
  assert.equal(migrated.credits, 5); // Capped to 5
  assert.equal(migrated.orderHistory[0].dishId, 'dubai-pancakes');
  assert.equal(migrated.orderHistory[0].name, 'Dubai Chocolate Pancakes');
  assert.equal(migrated.orderHistory[0].paymentMethod, 'pass_sessione');
  assert.equal(migrated.crm.schemaVersion, 3);
  assert.equal(migrated.crm.contacts[0].numeroAcquisti, 7);
  assert.equal(migrated.crm.contacts[0].fasciaEta, '18-24');
  assert.equal(migrated.crm.contacts[0].tipoDiFrequentazione, 'Laurea');
  assert.equal(migrated.crm.contacts[0].statoPassSessione, 'Attivo');
  assert.equal(migrated.crm.contacts[0].creditiPassSessioneResidui, 5);
});

test('CRM metrics use 29.90 EUR Pass Sessione and CSV escaping works accurately', () => {
  let state = createInitialState();
  state = joinPrimaFila(state, 'Politecnico – Leonardo');
  state = reserveDish(state, 'lasagna', 1_000).state;
  state = confirmPickup(state, 2_000).state;
  state = activatePassSessione(state);

  const metrics = deriveCrmMetrics(state);
  assert.equal(metrics.session.signups, 1);
  assert.equal(metrics.session.reservations, 1);
  assert.equal(metrics.session.pickups, 1);
  assert.equal(metrics.session.passActivations, 1);
  assert.equal(metrics.session.simulatedRevenue, 33.35); // 3.45 + 29.90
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
