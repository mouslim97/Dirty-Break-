import {
  ALL_DISHES,
  CampusId,
  DietaryFilter,
  Dish,
  INITIAL_STOCK_BY_CAMPUS,
  SEEDED_CRM_COHORT,
} from '../data/menuData.ts';
import {
  addDaysIso,
  AgeBracket,
  AttendanceType,
  CrmModuleState,
  createInitialCrmState,
  formatItalianDate,
  migrateCrmState,
  normalizeCampusName,
  PASS_RESERVATION_MINUTES,
  PASS_SESSIONE_CREDITS,
  PASS_SESSIONE_PRICE,
  PASS_SESSIONE_VALIDITY_DAYS,
  PassSessioneStatus,
  simulateContactAppActivated,
  simulateContactContentViewed,
  simulateContactMealReservation,
  simulateContactOrderPaidAndCollected,
  simulateContactPassSessioneExpired,
  simulateContactPassSessionePurchase,
  simulateContactPromoActivated,
  simulateContactReservationExpired,
  simulatePrimaFilaSignup,
  STANDARD_RESERVATION_MINUTES,
} from './crmModel.ts';

export type OrderStatus = 'riservato' | 'ritirato' | 'annullato' | 'scaduto';

export type PaymentMethod = 'card_demo' | 'pass_sessione' | 'prima_fila_promo';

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
  reservationMinutes: number;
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
  fasciaEta: AgeBracket;
  tipoDiFrequentazione: AttendanceType;
  primaFilaRedeemed: boolean;
  campus: CampusId;
  order: DemoOrder | null;
  orderHistory: DemoOrder[];
  orderSequence: number;
  purchases: number;
  pass: boolean;
  passStatus: PassSessioneStatus;
  credits: number;
  passPurchasedAt: string | null;
  passExpiresAt: string | null;
  passPurchasesCount: number;
  stockByCampus: Record<CampusId, Record<string, number>>;
  events: CrmEvent[];
  notifications: DemoNotification[];
  crm: CrmModuleState;
}

export interface ActionResult {
  state: DemoState;
  error?: 'active_reservation' | 'out_of_stock' | 'trend_locked' | 'no_active_order' | 'expired';
}

export const RESERVATION_DURATION_MS = STANDARD_RESERVATION_MINUTES * 60 * 1000;
export const PRIORITY_RESERVATION_DURATION_MS = PASS_RESERVATION_MINUTES * 60 * 1000;
export const DEMO_SCHEMA_VERSION = 3;
export const DEMO_STORAGE_KEY = 'dirty_break_demo_state_v3';
export const LEGACY_DEMO_STORAGE_KEY_V2 = 'dirty_break_demo_state_v2';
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

export function getReservationMinutes(state: DemoState): number {
  return state.pass && state.passStatus === 'Attivo'
    ? PASS_RESERVATION_MINUTES
    : STANDARD_RESERVATION_MINUTES;
}

export function getReservationDurationMs(state: DemoState): number {
  return getReservationMinutes(state) * 60 * 1000;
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
    fasciaEta: '18-24',
    tipoDiFrequentazione: 'Laurea',
    primaFilaRedeemed: false,
    campus: 'Politecnico – Leonardo',
    order: null,
    orderHistory: [],
    orderSequence: 0,
    purchases: 0,
    pass: false,
    passStatus: 'Non attivo',
    credits: 0,
    passPurchasedAt: null,
    passExpiresAt: null,
    passPurchasesCount: 0,
    stockByCampus: cloneInitialStock(),
    events: [],
    notifications: [
      {
        id: 'notif-init',
        time: new Date().toISOString(),
        title: 'Benvenuto nella demo Dirty Break',
        body: 'Esplora il menu inclusivo, simula Prima Fila (3,45 €), prenota un pasto (15 min standard o 30 min con Pass Sessione) e riscaldalo in uno dei 5 microonde della Heating Station.',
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
  const hasActivePass = state.pass && state.passStatus === 'Attivo';

  if (dish.isTrend) {
    return {
      displayPrice: formatEuro(dish.price),
      numericPrice: dish.price,
      usedCredit: false,
      usedPrimaFilaPromo: false,
      paymentMethod: 'card_demo',
      trendLocked: !hasActivePass,
    };
  }

  if (hasActivePass && state.credits > 0) {
    return {
      displayPrice: '1 credito Pass Sessione',
      numericPrice: 0,
      usedCredit: true,
      usedPrimaFilaPromo: false,
      paymentMethod: 'pass_sessione',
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
    fasciaEta: state.fasciaEta,
    tipoDiFrequentazione: state.tipoDiFrequentazione,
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

export function joinPrimaFila(
  state: DemoState,
  campus: CampusId,
  fasciaEta: AgeBracket = state.fasciaEta,
  tipoDiFrequentazione: AttendanceType = state.tipoDiFrequentazione,
  nowIso: string = new Date().toISOString()
): DemoState {
  const effectiveCampus = state.order?.status === 'riservato' ? state.campus : campus;
  const alreadyLead = state.lead;
  const { crm: syncedCrm } = simulatePrimaFilaSignup(state.crm, {
    firstName: 'Studente',
    lastName: 'Demo 001',
    email: SESSION_DEMO_EMAIL,
    ateneo: normalizeCampusName(effectiveCampus),
    fasciaEta,
    tipoDiFrequentazione,
    canaleDiProvenienza: 'Organico social',
    consentPromo: true,
    consentService: true,
  });
  const base: DemoState = {
    ...state,
    campus: effectiveCampus,
    fasciaEta,
    tipoDiFrequentazione,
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
    events: appendEvent(
      base,
      'prima_fila_iscrizione',
      `Lista pre-lancio (${fasciaEta} · ${tipoDiFrequentazione}); primo pasto Classic a 3,45 €`,
      nowIso
    ),
    notifications: appendNotification(
      base,
      'Benvenuto in Prima Fila! Promo 3,45 € attiva',
      `Ciao STUDENTE-001! Sei in lista per ${effectiveCampus} (${fasciaEta} · ${tipoDiFrequentazione}). Il tuo primo pasto Classic nella demo costa 3,45 € (-50%).`,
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

  const reservationMinutes = getReservationMinutes(state);
  const durationMs = reservationMinutes * 60 * 1000;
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
    expiry: now + durationMs,
    reservationMinutes,
  };

  const priceLabel = pricing.usedCredit ? '1 credito Pass Sessione' : formatEuro(pricing.numericPrice);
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

  const priorityTag =
    reservationMinutes === PASS_RESERVATION_MINUTES
      ? '30 minuti (prenotazione prioritaria Pass Sessione)'
      : '15 minuti';

  return {
    state: {
      ...next,
      events: appendEvent(
        next,
        'pasto_riservato',
        `${dish.name} • ${priceLabel} • ${pickupCode} (${reservationMinutes}m)`,
        nowIso
      ),
      notifications: appendNotification(
        next,
        `Prenotazione attiva (${pickupCode})`,
        `${dish.name} bloccato per ${priorityTag} al distributore refrigerato di ${state.campus}.`,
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
    const mins = state.order.reservationMinutes ?? STANDARD_RESERVATION_MINUTES;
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
          `Il timer di ${mins} minuti per ${expiredOrder.name} è terminato.`,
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
  const passExhausted = completedOrder.usedCredit && nextCredits === 0;
  const nextPassActive = passExhausted ? false : state.pass;
  const nextPassStatus: PassSessioneStatus = passExhausted ? 'Esaurito' : state.passStatus;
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

  let next: DemoState = {
    ...state,
    order: completedOrder,
    orderHistory: [completedOrder, ...state.orderHistory],
    purchases: state.purchases + 1,
    credits: nextCredits,
    pass: nextPassActive,
    passStatus: nextPassStatus,
    primaFilaRedeemed: nextPrimaFilaRedeemed,
    crm: nextCrm,
    stockByCampus: {
      ...state.stockByCampus,
      [completedOrder.campus]: campusStock,
    },
  };

  const detailPrice = completedOrder.usedCredit
    ? `1 credito Pass Sessione (${nextCredits}/5 rim.)`
    : formatEuro(completedOrder.price);

  next = {
    ...next,
    events: appendEvent(next, 'pasto_ritirato', `${completedOrder.name} • ${detailPrice}`, nowIso),
    notifications: appendNotification(
      next,
      'Ritiro confermato! Ora riscalda al Corner',
      `Hai ritirato ${completedOrder.name} (${completedOrder.pickupCode}) dal distributore refrigerato con posate e tovagliolo. Riscaldalo in uno dei 5 microonde della Heating Station e goditi la pausa!`,
      'Distributore (Demo)',
      nowIso
    ),
  };

  if (completedOrder.usedCredit && nextCredits > 0 && nextCredits <= 2) {
    next = {
      ...next,
      notifications: appendNotification(
        next,
        `Promemoria Pass Sessione: ${nextCredits}/5 crediti rimasti`,
        `Ti restano ${nextCredits} crediti Classic validi fino al ${formatItalianDate(
          next.passExpiresAt
        )}. Ricorda che non è previsto alcun rinnovo automatico.`,
        'App Push (Demo)',
        nowIso
      ),
    };
  } else if (passExhausted) {
    next = {
      ...next,
      notifications: appendNotification(
        next,
        'Pass Sessione esaurito (0/5 crediti)',
        'Hai utilizzato tutti e 5 i pasti del tuo Pass Sessione (nessun rinnovo automatico). Puoi acquistare un nuovo carnet a 29,90 € quando vuoi.',
        'App Push (Demo)',
        nowIso
      ),
    };
  }

  return { state: next };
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
        `${cancelledOrder.name} è stato liberato nel distributore refrigerato di ${cancelledOrder.campus}.`,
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
  const mins = state.order.reservationMinutes ?? STANDARD_RESERVATION_MINUTES;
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
      `I ${mins} minuti per ${expiredOrder.name} sono terminati.`,
      'App Push (Demo)',
      nowIso
    ),
  };
}

export function activatePassSessione(state: DemoState, nowIso: string = new Date().toISOString()): DemoState {
  if (state.pass && state.passStatus === 'Attivo' && state.credits > 0) return state;

  let nextCrm = state.crm;
  if (state.lead || nextCrm.contacts.some((c) => c.id === SESSION_DEMO_EMAIL)) {
    nextCrm = simulateContactPassSessionePurchase(ensureSessionCrmContact(state), SESSION_DEMO_EMAIL);
  }

  const purchaseIso = state.crm.demoDate;
  const expiryIso = addDaysIso(purchaseIso, PASS_SESSIONE_VALIDITY_DAYS);
  const nextCount = state.passPurchasesCount + 1;

  const next: DemoState = {
    ...state,
    pass: true,
    passStatus: 'Attivo',
    credits: PASS_SESSIONE_CREDITS,
    passPurchasedAt: purchaseIso,
    passExpiresAt: expiryIso,
    passPurchasesCount: nextCount,
    crm: nextCrm,
  };

  return {
    ...next,
    events: appendEvent(
      next,
      'pass_sessione_acquistato',
      `Pass #${nextCount} • 5 pasti Classic • 29,90 € (valido 30 gg fino al ${formatItalianDate(
        expiryIso
      )}, nessun rinnovo automatico)`,
      nowIso
    ),
    notifications: appendNotification(
      next,
      'Pass Sessione attivato (5/5 crediti)',
      `Carnet da 29,90 € attivo fino al ${formatItalianDate(
        expiryIso
      )} (nessun rinnovo automatico). Hai 5 pasti Classic (5,98 €/pasto equiv.), prenotazione prioritaria da 30 minuti e accesso anticipato 48h al Trend (8,90 €).`,
      'Email Benvenuto (Demo)',
      nowIso
    ),
  };
}

export function expirePassSessione(state: DemoState, nowIso: string = new Date().toISOString()): DemoState {
  if (!state.pass || state.passStatus !== 'Attivo') return state;
  let nextCrm = state.crm;
  if (nextCrm.contacts.some((c) => c.id === SESSION_DEMO_EMAIL)) {
    nextCrm = simulateContactPassSessioneExpired(nextCrm, SESSION_DEMO_EMAIL);
  }
  const unusedCredits = state.credits;
  const next: DemoState = {
    ...state,
    pass: false,
    passStatus: 'Scaduto',
    crm: nextCrm,
  };
  return {
    ...next,
    events: appendEvent(
      next,
      'pass_sessione_scaduto',
      `Scadenza 30 gg simulata (${unusedCredits} crediti residui scaduti; nessun rinnovo automatico)`,
      nowIso
    ),
    notifications: appendNotification(
      next,
      'Pass Sessione scaduto (nessun addebito automatico)',
      `La validità di 30 giorni del tuo carnet è terminata (${unusedCredits} crediti non usati). Nessun rinnovo automatico applicato: acquista un nuovo Pass Sessione quando vuoi.`,
      'App Push (Demo)',
      nowIso
    ),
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
  const sessionPass = state.passPurchasesCount;

  const sessionOrdersRevenue = state.orderHistory
    .filter((o) => o.status === 'ritirato')
    .reduce((acc, o) => acc + o.price, 0);
  const sessionRevenue = Number(
    (sessionOrdersRevenue + state.passPurchasesCount * PASS_SESSIONE_PRICE).toFixed(2)
  );
  const sessionConversion =
    sessionSignups > 0
      ? Math.round((Math.min(1, sessionPickups) / sessionSignups) * 100)
      : sessionPickups > 0
      ? 100
      : 0;

  const baseCohortSignups = SEEDED_CRM_COHORT.length;
  const baseCohortPickups = SEEDED_CRM_COHORT.reduce((acc, c) => acc + c.purchases, 0);
  const baseCohortPass = SEEDED_CRM_COHORT.filter((c) => c.hasPass).length;
  const baseCohortCustomers = SEEDED_CRM_COHORT.filter((c) => c.purchases > 0).length;

  const combinedSignups = baseCohortSignups + sessionSignups;
  const combinedReservations = baseCohortPickups + 3 + sessionReservations;
  const combinedPickups = baseCohortPickups + sessionPickups;
  const combinedPass = baseCohortPass + sessionPass;
  const combinedRevenue = Number(
    (baseCohortPickups * 6.9 + baseCohortPass * PASS_SESSIONE_PRICE + sessionRevenue).toFixed(2)
  );
  const combinedCustomers = baseCohortCustomers + (sessionPickups > 0 ? 1 : 0);
  const combinedConversion =
    combinedSignups > 0 ? Math.round((combinedCustomers / combinedSignups) * 100) : 0;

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
      label: 'Pass Sessione',
      sessionReached: state.passPurchasesCount > 0,
      cohortCount: combinedPass,
    },
  ];

  const automations: CrmMetrics['automations'] = [
    {
      id: 'auto-welcome',
      name: 'Welcome Prima Fila & Promo 3,45 €',
      trigger: 'Iscrizione a Prima Fila (18–34 · Laurea / Bootcamp)',
      action: 'Invio email benvenuto simulata + attivazione voucher -50% primo Classic',
      status: state.lead ? 'Attivata nella sessione' : 'Pronta (standby)',
      executions: baseCohortSignups + sessionSignups,
    },
    {
      id: 'auto-countdown',
      name: 'Promemoria Riserva (15m / 30m Pass Sessione)',
      trigger: 'Pasto riservato al distributore refrigerato',
      action: 'Push codice ritiro DB-DEMO + indicazione Heating Station (5 microonde)',
      status: sessionReservations > 0 ? 'Attivata nella sessione' : 'Pronta (standby)',
      executions: baseCohortPickups + 3 + sessionReservations,
    },
    {
      id: 'auto-upsell',
      name: 'Post-Ritiro & Proposta Pass Sessione',
      trigger: '3° acquisto Classic in 30 gg (senza Pass attivo) o >= 2 ordini serali pre-esame',
      action: 'Proposta carnet Pass Sessione 29,90 € (5 Classic, 5,98 €/pasto, 30 gg)',
      status: state.purchases > 0 ? 'Attivata nella sessione' : 'Pronta (standby)',
      executions: baseCohortCustomers + (state.purchases > 0 ? 1 : 0),
    },
    {
      id: 'auto-trend',
      name: 'Pass Sessione: 30m Priorità & Trend 48h',
      trigger: 'Acquisto Pass Sessione (senza rinnovo automatico)',
      action: 'Sblocco anteprima 48h Trend (8,90 €) + avvisi scadenza crediti 30 gg',
      status: state.passPurchasesCount > 0 ? 'Attivata nella sessione' : 'Pronta (standby)',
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

export function migrateDemoState(rawParsed: unknown): DemoState {
  const base = createInitialState();
  if (!rawParsed || typeof rawParsed !== 'object') return base;
  const parsed = rawParsed as Record<string, unknown>;

  const migratedCrm = parsed.crm ? migrateCrmState(parsed.crm) : base.crm;
  const rawOrder = parsed.order as Record<string, unknown> | null | undefined;
  const migratedOrder: DemoOrder | null = rawOrder
    ? {
        id: String(rawOrder.id ?? ''),
        pickupCode: String(rawOrder.pickupCode ?? ''),
        dishId: rawOrder.dishId === 'bowl' ? 'dubai-pancakes' : String(rawOrder.dishId ?? ''),
        name:
          rawOrder.name === 'Loaded Power Bowl'
            ? 'Dubai Chocolate Pancakes'
            : String(rawOrder.name ?? ''),
        isTrend: Boolean(rawOrder.isTrend),
        campus: (rawOrder.campus as CampusId) ?? 'Politecnico – Leonardo',
        status: (rawOrder.status as OrderStatus) ?? 'riservato',
        usedCredit: Boolean(rawOrder.usedCredit),
        usedPrimaFilaPromo: Boolean(rawOrder.usedPrimaFilaPromo),
        paymentMethod:
          rawOrder.paymentMethod === 'break_pass'
            ? 'pass_sessione'
            : ((rawOrder.paymentMethod as PaymentMethod) ?? 'card_demo'),
        price: typeof rawOrder.price === 'number' ? rawOrder.price : 6.9,
        createdAt: typeof rawOrder.createdAt === 'number' ? rawOrder.createdAt : Date.now(),
        expiry: typeof rawOrder.expiry === 'number' ? rawOrder.expiry : Date.now(),
        reservationMinutes:
          typeof rawOrder.reservationMinutes === 'number'
            ? rawOrder.reservationMinutes
            : STANDARD_RESERVATION_MINUTES,
        completedAt: typeof rawOrder.completedAt === 'number' ? rawOrder.completedAt : undefined,
      }
    : null;

  const rawHistory = Array.isArray(parsed.orderHistory) ? parsed.orderHistory : [];
  const migratedHistory: DemoOrder[] = rawHistory.map((item) => {
    const o = item as Record<string, unknown>;
    return {
      id: String(o.id ?? ''),
      pickupCode: String(o.pickupCode ?? ''),
      dishId: o.dishId === 'bowl' ? 'dubai-pancakes' : String(o.dishId ?? ''),
      name: o.name === 'Loaded Power Bowl' ? 'Dubai Chocolate Pancakes' : String(o.name ?? ''),
      isTrend: Boolean(o.isTrend),
      campus: (o.campus as CampusId) ?? 'Politecnico – Leonardo',
      status: (o.status as OrderStatus) ?? 'ritirato',
      usedCredit: Boolean(o.usedCredit),
      usedPrimaFilaPromo: Boolean(o.usedPrimaFilaPromo),
      paymentMethod:
        o.paymentMethod === 'break_pass'
          ? 'pass_sessione'
          : ((o.paymentMethod as PaymentMethod) ?? 'card_demo'),
      price: typeof o.price === 'number' ? o.price : 6.9,
      createdAt: typeof o.createdAt === 'number' ? o.createdAt : Date.now(),
      expiry: typeof o.expiry === 'number' ? o.expiry : Date.now(),
      reservationMinutes:
        typeof o.reservationMinutes === 'number'
          ? o.reservationMinutes
          : STANDARD_RESERVATION_MINUTES,
      completedAt: typeof o.completedAt === 'number' ? o.completedAt : undefined,
    };
  });

  const legacyPassActive = Boolean(parsed.pass);
  const legacyCredits = typeof parsed.credits === 'number' ? parsed.credits : 0;
  const migratedCredits = legacyPassActive
    ? Math.min(PASS_SESSIONE_CREDITS, Math.max(0, legacyCredits))
    : Math.min(PASS_SESSIONE_CREDITS, Math.max(0, legacyCredits));

  let passStatus: PassSessioneStatus = 'Non attivo';
  if (typeof parsed.passStatus === 'string') {
    passStatus = parsed.passStatus as PassSessioneStatus;
  } else if (legacyPassActive) {
    passStatus = migratedCredits === 0 ? 'Esaurito' : 'Attivo';
  }

  const passPurchasedAt =
    typeof parsed.passPurchasedAt === 'string'
      ? parsed.passPurchasedAt
      : legacyPassActive
      ? migratedCrm.demoDate
      : null;

  const passExpiresAt =
    typeof parsed.passExpiresAt === 'string'
      ? parsed.passExpiresAt
      : passPurchasedAt
      ? addDaysIso(passPurchasedAt, PASS_SESSIONE_VALIDITY_DAYS)
      : null;

  const passPurchasesCount =
    typeof parsed.passPurchasesCount === 'number'
      ? parsed.passPurchasesCount
      : legacyPassActive
      ? 1
      : 0;

  return {
    ...base,
    lead: Boolean(parsed.lead),
    leadCampus: parsed.leadCampus as CampusId | undefined,
    leadJoinedAt: typeof parsed.leadJoinedAt === 'string' ? parsed.leadJoinedAt : undefined,
    fasciaEta: (parsed.fasciaEta as AgeBracket) ?? '18-24',
    tipoDiFrequentazione: (parsed.tipoDiFrequentazione as AttendanceType) ?? 'Laurea',
    primaFilaRedeemed: Boolean(parsed.primaFilaRedeemed),
    campus: (parsed.campus as CampusId) ?? 'Politecnico – Leonardo',
    order: migratedOrder,
    orderHistory: migratedHistory,
    orderSequence: typeof parsed.orderSequence === 'number' ? parsed.orderSequence : 0,
    purchases: typeof parsed.purchases === 'number' ? parsed.purchases : 0,
    pass: passStatus === 'Attivo' && migratedCredits > 0,
    passStatus,
    credits: migratedCredits,
    passPurchasedAt,
    passExpiresAt,
    passPurchasesCount,
    stockByCampus: normalizeStockByCampus(
      parsed.stockByCampus as Partial<Record<CampusId, Record<string, number>>> | undefined,
      base.stockByCampus
    ),
    events: Array.isArray(parsed.events) ? (parsed.events as CrmEvent[]) : [],
    notifications: Array.isArray(parsed.notifications)
      ? (parsed.notifications as DemoNotification[])
      : base.notifications,
    crm: migratedCrm,
    schemaVersion: DEMO_SCHEMA_VERSION,
  };
}

export function loadStateFromStorage(): DemoState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialState();
  }
  try {
    const rawV3 = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (rawV3) {
      const parsed = JSON.parse(rawV3) as unknown;
      return expireReservationIfNeeded(migrateDemoState(parsed));
    }

    // Non-destructive migration from v2 schema if present
    const rawV2 = window.localStorage.getItem(LEGACY_DEMO_STORAGE_KEY_V2);
    if (rawV2) {
      const parsedV2 = JSON.parse(rawV2) as unknown;
      const migrated = expireReservationIfNeeded(migrateDemoState(parsedV2));
      saveStateToStorage(migrated);
      return migrated;
    }

    return createInitialState();
  } catch {
    return createInitialState();
  }
}
