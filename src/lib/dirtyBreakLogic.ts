import {
  ALL_DISHES,
  CampusId,
  DietaryFilter,
  Dish,
  INITIAL_STOCK_BY_CAMPUS,
  SEEDED_CRM_COHORT,
} from '../data/menuData.ts';
import {
  CrmModuleState,
  createInitialCrmState,
  normalizeCampusName,
  simulateContactAppActivated,
  simulateContactBreakPassActivation,
  simulateContactBreakPassCancel,
  simulateContactContentViewed,
  simulateContactMealReservation,
  simulateContactOrderPaidAndCollected,
  simulateContactPromoActivated,
  simulateContactReservationExpired,
  simulatePrimaFilaSignup,
} from './crmModel.ts';

export type OrderStatus = 'riservato' | 'ritirato' | 'annullato' | 'scaduto';

export type PaymentMethod = 'card_demo' | 'break_pass' | 'prima_fila_promo';

export interface DemoOrder {
  id: string;
  pickupCode: string;
  dishId: string;
  name: string;
  isTrend: boolean;
  campus: CampusId;
  status: OrderStatus;
  usedCredit: boolean;
  usedPrimaFilaPromo: boolean;
  paymentMethod: PaymentMethod;
  price: number;
  createdAt: number;
  expiry: number;
  completedAt?: number;
}

export interface CrmEvent {
  id: string;
  time: string;
  event: string;
  detail: string;
  campus: CampusId;
  actorId: string;
}

export interface DemoNotification {
  id: string;
  time: string;
  title: string;
  body: string;
  channel: 'App Push (Demo)' | 'Email Benvenuto (Demo)' | 'Distributore (Demo)';
  read: boolean;
}

export interface DemoState {
  schemaVersion: number;
  lead: boolean;
  leadCampus?: CampusId;
  leadJoinedAt?: string;
  primaFilaRedeemed: boolean;
  campus: CampusId;
  order: DemoOrder | null;
  orderHistory: DemoOrder[];
  orderSequence: number;
  purchases: number;
  pass: boolean;
  credits: number;
  stockByCampus: Record<CampusId, Record<string, number>>;
  events: CrmEvent[];
  notifications: DemoNotification[];
  crm: CrmModuleState;
}

export interface ActionResult {
  state: DemoState;
  error?: 'active_reservation' | 'out_of_stock' | 'trend_locked' | 'no_active_order' | 'expired' | 'pass_credit_locked';
}

export const RESERVATION_DURATION_MS = 15 * 60 * 1000;
export const DEMO_SCHEMA_VERSION = 2;
export const DEMO_STORAGE_KEY = 'dirty_break_demo_state_v2';
export const SESSION_DEMO_EMAIL = 'studente-001@example.invalid';

export function formatEuro(amount: number): string {
  return amount.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
}

export function formatCountdown(expiry: number, now: number = Date.now()): string {
  const secs = Math.max(0, Math.ceil((expiry - now) / 1000));
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function cloneInitialStock(): Record<CampusId, Record<string, number>> {
  return {
    'Politecnico – Leonardo': { ...INITIAL_STOCK_BY_CAMPUS['Politecnico – Leonardo'] },
    'Milano-Bicocca': { ...INITIAL_STOCK_BY_CAMPUS['Milano-Bicocca'] },
  };
}

export function createInitialState(): DemoState {
  return {
    schemaVersion: DEMO_SCHEMA_VERSION,
    lead: false,
    primaFilaRedeemed: false,
    campus: 'Politecnico – Leonardo',
    order: null,
    orderHistory: [],
    orderSequence: 0,
    purchases: 0,
    pass: false,
    credits: 0,
    stockByCampus: cloneInitialStock(),
    events: [],
    notifications: [
      {
        id: 'notif-init',
        time: new Date().toISOString(),
        title: 'Benvenuto nella demo Dirty Break',
        body: 'Esplora il menu inclusivo, simula Prima Fila (3,45 €), prenota un pasto per 15 minuti o attiva il Break Pass.',
        channel: 'App Push (Demo)',
        read: false,
      },
    ],
    crm: createInitialCrmState(),
  };
}

export function filterDishes(dishes: Dish[], filter: DietaryFilter): Dish[] {
  if (filter === 'all') return dishes;
  return dishes.filter((d) => d.tags.includes(filter));
}

export function getDishStock(state: DemoState, dishId: string, campus: CampusId = state.campus): number {
  return state.stockByCampus[campus]?.[dishId] ?? 0;
}

export interface ComputedDishPricing {
  displayPrice: string;
  numericPrice: number;
  usedCredit: boolean;
  usedPrimaFilaPromo: boolean;
  paymentMethod: PaymentMethod;
  trendLocked: boolean;
}

export function getDishPricing(state: DemoState, dish: Dish): ComputedDishPricing {
  if (dish.isTrend) {
    return {
      displayPrice: formatEuro(dish.price),
      numericPrice: dish.price,
      usedCredit: false,
      usedPrimaFilaPromo: false,
      paymentMethod: 'card_demo',
      trendLocked: !state.pass,
    };
  }

  if (state.pass && state.credits > 0) {
    return {
      displayPrice: '1 credito Break Pass',
      numericPrice: 0,
      usedCredit: true,
      usedPrimaFilaPromo: false,
      paymentMethod: 'break_pass',
      trendLocked: false,
    };
  }

  if (state.lead && !state.primaFilaRedeemed) {
    return {
      displayPrice: '3,45 € (Prima Fila -50%)',
      numericPrice: 3.45,
      usedCredit: false,
      usedPrimaFilaPromo: true,
      paymentMethod: 'prima_fila_promo',
      trendLocked: false,
    };
  }

  return {
    displayPrice: formatEuro(dish.price),
    numericPrice: dish.price,
    usedCredit: false,
    usedPrimaFilaPromo: false,
    paymentMethod: 'card_demo',
    trendLocked: false,
  };
}

function appendEvent(
  state: DemoState,
  event: string,
  detail: string,
  nowIso: string = new Date().toISOString()
): CrmEvent[] {
  const entry: CrmEvent = {
    id: `evt-${state.events.length + 1}-${Math.random().toString(36).slice(2, 6)}`,
    time: nowIso,
    event,
    detail,
    campus: state.campus,
    actorId: 'STUDENTE-001',
  };
  return [...state.events, entry];
}

function appendNotification(
  state: DemoState,
  title: string,
  body: string,
  channel: DemoNotification['channel'],
  nowIso: string = new Date().toISOString()
): DemoNotification[] {
  const entry: DemoNotification = {
    id: `notif-${state.notifications.length + 1}-${Math.random().toString(36).slice(2, 6)}`,
    time: nowIso,
    title,
    body,
    channel,
    read: false,
  };
  return [entry, ...state.notifications];
}

function ensureSessionCrmContact(state: DemoState): CrmModuleState {
  const exists = state.crm.contacts.some((c) => c.id === SESSION_DEMO_EMAIL);
  if (exists) return state.crm;
  return simulatePrimaFilaSignup(state.crm, {
    firstName: 'Studente',
    lastName: 'Demo 001',
    email: SESSION_DEMO_EMAIL,
    ateneo: normalizeCampusName(state.campus),
    tipoDiCorso: 'Triennale',
    canaleDiProvenienza: 'Organico social',
    consentPromo: true,
    consentService: true,
  }).crm;
}

export function recordEvent(state: DemoState, event: string, detail: string, nowIso?: string): DemoState {
  let nextCrm = state.crm;
  if (event === 'app_aperta' && state.crm.contacts.some((c) => c.id === SESSION_DEMO_EMAIL)) {
    nextCrm = simulateContactAppActivated(nextCrm, SESSION_DEMO_EMAIL);
  } else if (
    event === 'piatto_visualizzato' &&
    state.crm.contacts.some((c) => c.id === SESSION_DEMO_EMAIL)
  ) {
    nextCrm = simulateContactContentViewed(nextCrm, SESSION_DEMO_EMAIL, `Menu: ${detail}`);
  }
  return {
    ...state,
    crm: nextCrm,
    events: appendEvent(state, event, detail, nowIso),
  };
}

export function chooseCampus(state: DemoState, campus: CampusId, nowIso?: string): ActionResult {
  if (state.order?.status === 'riservato') {
    return { state, error: 'active_reservation' };
  }
  if (state.campus === campus) {
    return { state };
  }
  const next: DemoState = {
    ...state,
    campus,
  };
  return {
    state: {
      ...next,
      events: appendEvent(next, 'campus_selezionato', campus, nowIso),
    },
  };
}

export function joinPrimaFila(state: DemoState, campus: CampusId, nowIso: string = new Date().toISOString()): DemoState {
  const effectiveCampus = state.order?.status === 'riservato' ? state.campus : campus;
  const alreadyLead = state.lead;
  const { crm: syncedCrm } = simulatePrimaFilaSignup(state.crm, {
    firstName: 'Studente',
    lastName: 'Demo 001',
    email: SESSION_DEMO_EMAIL,
    ateneo: normalizeCampusName(effectiveCampus),
    tipoDiCorso: 'Triennale',
    canaleDiProvenienza: 'Organico social',
    consentPromo: true,
    consentService: true,
  });
  const base: DemoState = {
    ...state,
    campus: effectiveCampus,
    lead: true,
    leadCampus: effectiveCampus,
    leadJoinedAt: state.leadJoinedAt ?? nowIso,
    crm: syncedCrm,
  };

  if (alreadyLead) {
    return base;
  }

  return {
    ...base,
    events: appendEvent(base, 'prima_fila_iscrizione', 'Lista pre-lancio; primo pasto Classic a 3,45 €', nowIso),
    notifications: appendNotification(
      base,
      'Benvenuto in Prima Fila! Promo 3,45 € attiva',
      `Ciao STUDENTE-001! Sei in lista per ${effectiveCampus}. Il tuo primo pasto Classic nella demo costa 3,45 € (-50%).`,
      'Email Benvenuto (Demo)',
      nowIso
    ),
  };
}

export function reserveDish(
  state: DemoState,
  dishId: string,
  now: number = Date.now()
): ActionResult {
  if (state.order?.status === 'riservato') {
    return { state, error: 'active_reservation' };
  }

  const dish = ALL_DISHES.find((d) => d.id === dishId);
  if (!dish) {
    return { state };
  }

  const pricing = getDishPricing(state, dish);
  if (pricing.trendLocked) {
    return { state, error: 'trend_locked' };
  }

  const stock = getDishStock(state, dish.id, state.campus);
  if (stock <= 0) {
    return { state, error: 'out_of_stock' };
  }

  const nextSeq = state.orderSequence + 1;
  const pickupCode = `DB-DEMO-${String(nextSeq).padStart(2, '0')}`;
  const nowIso = new Date(now).toISOString();

  const order: DemoOrder = {
    id: `ord-${nextSeq}-${now}`,
    pickupCode,
    dishId: dish.id,
    name: dish.name,
    isTrend: Boolean(dish.isTrend),
    campus: state.campus,
    status: 'riservato',
    usedCredit: pricing.usedCredit,
    usedPrimaFilaPromo: pricing.usedPrimaFilaPromo,
    paymentMethod: pricing.paymentMethod,
    price: pricing.numericPrice,
    createdAt: now,
    expiry: now + RESERVATION_DURATION_MS,
  };

  const priceLabel = pricing.usedCredit ? '1 credito Break Pass' : formatEuro(pricing.numericPrice);
  let nextCrm = state.crm;
  if (state.lead || state.crm.contacts.some((c) => c.id === SESSION_DEMO_EMAIL)) {
    nextCrm = ensureSessionCrmContact(state);
    if (pricing.usedPrimaFilaPromo) {
      nextCrm = simulateContactPromoActivated(nextCrm, SESSION_DEMO_EMAIL);
    }
    nextCrm = simulateContactMealReservation(
      nextCrm,
      SESSION_DEMO_EMAIL,
      { id: dish.id, name: dish.name, isTrend: Boolean(dish.isTrend) },
      now
    ).crm;
  }

  const next: DemoState = {
    ...state,
    order,
    orderSequence: nextSeq,
    crm: nextCrm,
  };

  return {
    state: {
      ...next,
      events: appendEvent(next, 'pasto_riservato', `${dish.name} • ${priceLabel} • ${pickupCode}`, nowIso),
      notifications: appendNotification(
        next,
        `Prenotazione attiva (${pickupCode})`,
        `${dish.name} bloccato per 15 minuti presso ${state.campus}.`,
        'Distributore (Demo)',
        nowIso
      ),
    },
  };
}

export function confirmPickup(state: DemoState, now: number = Date.now()): ActionResult {
  if (!state.order || state.order.status !== 'riservato') {
    return { state, error: 'no_active_order' };
  }

  const nowIso = new Date(now).toISOString();

  if (now >= state.order.expiry) {
    const expiredOrder: DemoOrder = {
      ...state.order,
      status: 'scaduto',
      completedAt: now,
    };
    const expiredState: DemoState = {
      ...state,
      order: expiredOrder,
      orderHistory: [expiredOrder, ...state.orderHistory],
    };
    return {
      state: {
        ...expiredState,
        events: appendEvent(expiredState, 'prenotazione_scaduta', expiredOrder.name, nowIso),
        notifications: appendNotification(
          expiredState,
          'Prenotazione scaduta',
          `Il timer di 15 minuti per ${expiredOrder.name} è terminato.`,
          'App Push (Demo)',
          nowIso
        ),
      },
      error: 'expired',
    };
  }

  const completedOrder: DemoOrder = {
    ...state.order,
    status: 'ritirato',
    completedAt: now,
  };

  const campusStock = { ...(state.stockByCampus[completedOrder.campus] ?? {}) };
  const currentQty = campusStock[completedOrder.dishId] ?? 0;
  campusStock[completedOrder.dishId] = Math.max(0, currentQty - 1);

  const nextCredits = completedOrder.usedCredit ? Math.max(0, state.credits - 1) : state.credits;
  const nextPrimaFilaRedeemed = state.primaFilaRedeemed || completedOrder.usedPrimaFilaPromo;

  let nextCrm = state.crm;
  if (state.lead || nextCrm.contacts.some((c) => c.id === SESSION_DEMO_EMAIL)) {
    nextCrm = ensureSessionCrmContact(state);
    nextCrm = simulateContactOrderPaidAndCollected(nextCrm, SESSION_DEMO_EMAIL, {
      id: completedOrder.dishId,
      name: completedOrder.name,
      isTrend: completedOrder.isTrend,
    }).crm;
  }

  const next: DemoState = {
    ...state,
    order: completedOrder,
    orderHistory: [completedOrder, ...state.orderHistory],
    purchases: state.purchases + 1,
    credits: nextCredits,
    primaFilaRedeemed: nextPrimaFilaRedeemed,
    crm: nextCrm,
    stockByCampus: {
      ...state.stockByCampus,
      [completedOrder.campus]: campusStock,
    },
  };

  const detailPrice = completedOrder.usedCredit ? 'credito utilizzato' : formatEuro(completedOrder.price);

  return {
    state: {
      ...next,
      events: appendEvent(next, 'pasto_ritirato', `${completedOrder.name} • ${detailPrice}`, nowIso),
      notifications: appendNotification(
        next,
        'Ritiro confermato! Buon break',
        `${completedOrder.name} erogato con posate e tovagliolo (${completedOrder.pickupCode}).`,
        'Distributore (Demo)',
        nowIso
      ),
    },
  };
}

export function cancelReservation(state: DemoState, now: number = Date.now()): ActionResult {
  if (!state.order || state.order.status !== 'riservato') {
    return { state, error: 'no_active_order' };
  }
  const nowIso = new Date(now).toISOString();
  const cancelledOrder: DemoOrder = {
    ...state.order,
    status: 'annullato',
    completedAt: now,
  };
  const next: DemoState = {
    ...state,
    order: cancelledOrder,
    orderHistory: [cancelledOrder, ...state.orderHistory],
  };
  return {
    state: {
      ...next,
      events: appendEvent(next, 'prenotazione_annullata', cancelledOrder.name, nowIso),
      notifications: appendNotification(
        next,
        'Prenotazione annullata',
        `${cancelledOrder.name} è stato liberato nel distributore di ${cancelledOrder.campus}.`,
        'App Push (Demo)',
        nowIso
      ),
    },
  };
}

export function expireReservationIfNeeded(state: DemoState, now: number = Date.now()): DemoState {
  if (!state.order || state.order.status !== 'riservato' || now < state.order.expiry) {
    return state;
  }
  const nowIso = new Date(now).toISOString();
  const expiredOrder: DemoOrder = {
    ...state.order,
    status: 'scaduto',
    completedAt: now,
  };
  let nextCrm = state.crm;
  if (nextCrm.contacts.some((c) => c.id === SESSION_DEMO_EMAIL)) {
    nextCrm = simulateContactReservationExpired(nextCrm, SESSION_DEMO_EMAIL);
  }
  const next: DemoState = {
    ...state,
    order: expiredOrder,
    orderHistory: [expiredOrder, ...state.orderHistory],
    crm: nextCrm,
  };
  return {
    ...next,
    events: appendEvent(next, 'prenotazione_scaduta', expiredOrder.name, nowIso),
    notifications: appendNotification(
      next,
      'Prenotazione scaduta',
      `I 15 minuti per ${expiredOrder.name} sono terminati.`,
      'App Push (Demo)',
      nowIso
    ),
  };
}

export function activateBreakPass(state: DemoState, nowIso: string = new Date().toISOString()): DemoState {
  if (state.pass) return state;
  let nextCrm = state.crm;
  if (state.lead || nextCrm.contacts.some((c) => c.id === SESSION_DEMO_EMAIL)) {
    nextCrm = simulateContactBreakPassActivation(ensureSessionCrmContact(state), SESSION_DEMO_EMAIL);
  }
  const next: DemoState = {
    ...state,
    pass: true,
    credits: 10,
    crm: nextCrm,
  };
  return {
    ...next,
    events: appendEvent(next, 'break_pass_attivato', '10 pasti Classic • 59,90 € mensili (simulazione)', nowIso),
    notifications: appendNotification(
      next,
      'Break Pass attivato (10/10 crediti)',
      'Hai 10 pasti Classic (5,99 €/pasto equiv.) e accesso anticipato di 48h al Trend del mese.',
      'Email Benvenuto (Demo)',
      nowIso
    ),
  };
}

export function cancelBreakPass(state: DemoState, nowIso: string = new Date().toISOString()): ActionResult {
  if (!state.pass) return { state };
  if (state.order?.status === 'riservato' && state.order.usedCredit) {
    return { state, error: 'pass_credit_locked' };
  }
  let nextCrm = state.crm;
  if (nextCrm.contacts.some((c) => c.id === SESSION_DEMO_EMAIL)) {
    nextCrm = simulateContactBreakPassCancel(nextCrm, SESSION_DEMO_EMAIL);
  }
  const next: DemoState = {
    ...state,
    pass: false,
    credits: 0,
    crm: nextCrm,
  };
  return {
    state: {
      ...next,
      events: appendEvent(next, 'break_pass_disdetto', 'Disdetta dimostrativa; condizioni reali da definire', nowIso),
      notifications: appendNotification(
        next,
        'Break Pass disdetto (demo)',
        'Rinnovo simulato disattivato. Puoi riattivare il pass in qualsiasi momento.',
        'App Push (Demo)',
        nowIso
      ),
    },
  };
}

export function restockCampus(state: DemoState, campus: CampusId = state.campus, nowIso: string = new Date().toISOString()): DemoState {
  const next: DemoState = {
    ...state,
    stockByCampus: {
      ...state.stockByCampus,
      [campus]: { ...INITIAL_STOCK_BY_CAMPUS[campus] },
    },
  };
  return {
    ...next,
    events: appendEvent(next, 'distributore_ricaricato', `Stock ripristinato su ${campus}`, nowIso),
    notifications: appendNotification(
      next,
      `Distributore rifornito (${campus})`,
      'Disponibilità simulata riportata al livello iniziale.',
      'Distributore (Demo)',
      nowIso
    ),
  };
}

export function markAllNotificationsRead(state: DemoState): DemoState {
  return {
    ...state,
    notifications: state.notifications.map((n) => ({ ...n, read: true })),
  };
}

export interface CrmMetrics {
  session: {
    signups: number;
    reservations: number;
    pickups: number;
    passActivations: number;
    simulatedRevenue: number;
    conversionRate: number;
  };
  cohortCombined: {
    signups: number;
    reservations: number;
    pickups: number;
    passActivations: number;
    simulatedRevenue: number;
    conversionRate: number;
  };
  pipeline: {
    step: number;
    label: string;
    sessionReached: boolean;
    cohortCount: number;
  }[];
  automations: {
    id: string;
    name: string;
    trigger: string;
    action: string;
    status: 'Attivata nella sessione' | 'Pronta (standby)';
    executions: number;
  }[];
}

export function deriveCrmMetrics(state: DemoState): CrmMetrics {
  const sessionSignups = state.lead ? 1 : 0;
  const sessionReservations = state.events.filter((e) => e.event === 'pasto_riservato').length;
  const sessionPickups = state.purchases;
  const sessionPass = state.pass ? 1 : 0;

  const sessionOrdersRevenue = state.orderHistory
    .filter((o) => o.status === 'ritirato')
    .reduce((acc, o) => acc + o.price, 0);
  const sessionRevenue = Number((sessionOrdersRevenue + (state.pass ? 59.9 : 0)).toFixed(2));
  const sessionConversion = sessionSignups > 0 ? Math.round((Math.min(1, sessionPickups) / sessionSignups) * 100) : sessionPickups > 0 ? 100 : 0;

  const baseCohortSignups = SEEDED_CRM_COHORT.length;
  const baseCohortPickups = SEEDED_CRM_COHORT.reduce((acc, c) => acc + c.purchases, 0);
  const baseCohortPass = SEEDED_CRM_COHORT.filter((c) => c.hasPass).length;
  const baseCohortCustomers = SEEDED_CRM_COHORT.filter((c) => c.purchases > 0).length;

  const combinedSignups = baseCohortSignups + sessionSignups;
  const combinedReservations = baseCohortPickups + 3 + sessionReservations;
  const combinedPickups = baseCohortPickups + sessionPickups;
  const combinedPass = baseCohortPass + sessionPass;
  const combinedRevenue = Number((baseCohortPickups * 6.9 + baseCohortPass * 59.9 + sessionRevenue).toFixed(2));
  const combinedCustomers = baseCohortCustomers + (sessionPickups > 0 ? 1 : 0);
  const combinedConversion = combinedSignups > 0 ? Math.round((combinedCustomers / combinedSignups) * 100) : 0;

  const hasInterest = state.events.some(
    (e) => e.event === 'piatto_visualizzato' || e.event === 'pasto_riservato'
  );

  const pipeline = [
    {
      step: 1,
      label: 'Scoperta',
      sessionReached: true,
      cohortCount: combinedSignups + 4,
    },
    {
      step: 2,
      label: 'Contatto (Prima Fila)',
      sessionReached: state.lead,
      cohortCount: combinedSignups,
    },
    {
      step: 3,
      label: 'Interesse',
      sessionReached: hasInterest,
      cohortCount: baseCohortCustomers + 1 + (hasInterest ? 1 : 0),
    },
    {
      step: 4,
      label: 'Cliente',
      sessionReached: state.purchases > 0,
      cohortCount: combinedCustomers,
    },
    {
      step: 5,
      label: 'Abbonato',
      sessionReached: state.pass,
      cohortCount: combinedPass,
    },
  ];

  const automations: CrmMetrics['automations'] = [
    {
      id: 'auto-welcome',
      name: 'Welcome Prima Fila & Promo 3,45 €',
      trigger: 'Iscrizione a Prima Fila',
      action: 'Invio email benvenuto simulata + attivazione voucher -50% primo Classic',
      status: state.lead ? 'Attivata nella sessione' : 'Pronta (standby)',
      executions: baseCohortSignups + sessionSignups,
    },
    {
      id: 'auto-countdown',
      name: 'Promemoria Riserva 15 Minuti',
      trigger: 'Pasto riservato in app',
      action: 'Push notifica codice ritiro DB-DEMO + alert pre-scadenza',
      status: sessionReservations > 0 ? 'Attivata nella sessione' : 'Pronta (standby)',
      executions: baseCohortPickups + 3 + sessionReservations,
    },
    {
      id: 'auto-upsell',
      name: 'Post-Ritiro & Proposta Break Pass',
      trigger: 'Completamento 1° ritiro al corner',
      action: 'Richiesta feedback + proposta Break Pass 59,90 €/mese (5,99 €/pasto)',
      status: state.purchases > 0 ? 'Attivata nella sessione' : 'Pronta (standby)',
      executions: baseCohortCustomers + (state.purchases > 0 ? 1 : 0),
    },
    {
      id: 'auto-trend',
      name: 'Early Access Trend Drop 48h',
      trigger: 'Attivazione Break Pass',
      action: 'Sblocco anteprima 48h del piatto Trend mensile + riepilogo crediti',
      status: state.pass ? 'Attivata nella sessione' : 'Pronta (standby)',
      executions: baseCohortPass + sessionPass,
    },
  ];

  return {
    session: {
      signups: sessionSignups,
      reservations: sessionReservations,
      pickups: sessionPickups,
      passActivations: sessionPass,
      simulatedRevenue: sessionRevenue,
      conversionRate: sessionConversion,
    },
    cohortCombined: {
      signups: combinedSignups,
      reservations: combinedReservations,
      pickups: combinedPickups,
      passActivations: combinedPass,
      simulatedRevenue: combinedRevenue,
      conversionRate: combinedConversion,
    },
    pipeline,
    automations,
  };
}

export function buildEventsCsv(events: CrmEvent[]): string {
  const rows: string[][] = [
    ['timestamp', 'attore', 'evento', 'dettaglio', 'campus'],
    ...events.map((e) => [e.time, e.actorId, e.event, e.detail, e.campus]),
  ];
  return rows
    .map((row) =>
      row
        .map((val) => `"${String(val).replaceAll('"', '""')}"`)
        .join(';')
    )
    .join('\n');
}

export function saveStateToStorage(state: DemoState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function normalizeStockByCampus(
  parsedStock: Partial<Record<CampusId, Record<string, number>>> | undefined,
  baseStock: Record<CampusId, Record<string, number>> = cloneInitialStock()
): Record<CampusId, Record<string, number>> {
  const campuses: CampusId[] = ['Politecnico – Leonardo', 'Milano-Bicocca'];
  const result = {} as Record<CampusId, Record<string, number>>;
  for (const campus of campuses) {
    const existing = parsedStock?.[campus] ?? {};
    const mergedCampus: Record<string, number> = { ...baseStock[campus] };
    for (const [dishKey, qty] of Object.entries(existing)) {
      if (dishKey === 'bowl') continue;
      if (typeof qty === 'number' && Number.isFinite(qty)) {
        mergedCampus[dishKey] = qty;
      }
    }
    if (
      mergedCampus['dubai-pancakes'] === baseStock[campus]['dubai-pancakes'] &&
      existing['dubai-pancakes'] === undefined &&
      typeof existing['bowl'] === 'number'
    ) {
      mergedCampus['dubai-pancakes'] = existing['bowl'];
    }
    result[campus] = mergedCampus;
  }
  return result;
}

export function loadStateFromStorage(): DemoState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialState();
  }
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<DemoState>;
    if (parsed.schemaVersion !== DEMO_SCHEMA_VERSION) {
      return createInitialState();
    }
    const base = createInitialState();
    const merged: DemoState = {
      ...base,
      ...parsed,
      schemaVersion: DEMO_SCHEMA_VERSION,
      stockByCampus: normalizeStockByCampus(parsed.stockByCampus, base.stockByCampus),
      orderHistory: Array.isArray(parsed.orderHistory) ? parsed.orderHistory : [],
      events: Array.isArray(parsed.events) ? parsed.events : [],
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : base.notifications,
      crm:
        parsed.crm &&
        parsed.crm.schemaVersion === DEMO_SCHEMA_VERSION &&
        Array.isArray(parsed.crm.contacts) &&
        parsed.crm.contacts.length >= 20
          ? {
              ...base.crm,
              ...parsed.crm,
            }
          : base.crm,
    };
    return expireReservationIfNeeded(merged);
  } catch {
    return createInitialState();
  }
}
