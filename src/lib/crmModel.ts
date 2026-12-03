import { CONTACTS_CSV_RAW } from '../data/contactsCsvRaw.ts';

export type LifecycleStage =
  | 'Lead'
  | 'Marketing Qualified Lead'
  | 'Sales Qualified Lead'
  | 'Customer'
  | 'Other';

export type AgeBracket = '18-24' | '25-34' | 'Under 18' | 'Over 34' | 'Non applicabile';

export type AttendanceType = 'Laurea' | 'Bootcamp' | 'Visita occasionale';

export type PassSessioneStatus = 'Non attivo' | 'Attivo' | 'Esaurito' | 'Scaduto';

export type ContactSegment = 'Curious' | 'Hungry' | 'Loyal' | 'Nessuno';

export type DealStage =
  | 'Primo contatto'
  | 'Incontro'
  | 'Sopralluogo'
  | 'Proposta inviata'
  | 'Accordo firmato'
  | 'Non interessato';

export const PASS_SESSIONE_PRICE = 29.9;
export const PASS_SESSIONE_CREDITS = 5;
export const PASS_SESSIONE_EQUIV_PRICE = 5.98;
export const PASS_SESSIONE_SAVINGS = 4.6;
export const PASS_SESSIONE_VALIDITY_DAYS = 30;
export const STANDARD_RESERVATION_MINUTES = 15;
export const PASS_RESERVATION_MINUTES = 30;

export const AGE_BRACKETS: readonly AgeBracket[] = [
  '18-24',
  '25-34',
  'Under 18',
  'Over 34',
  'Non applicabile',
];
export const TARGET_AGE_BRACKETS: readonly AgeBracket[] = ['18-24', '25-34'];

export const ATTENDANCE_TYPES: readonly AttendanceType[] = [
  'Laurea',
  'Bootcamp',
  'Visita occasionale',
];
export const FIT_ATTENDANCE_TYPES: readonly AttendanceType[] = ['Laurea', 'Bootcamp'];

export interface ActiveReservationInfo {
  id: string;
  dishId: string;
  dishName: string;
  isTrend: boolean;
  price: number;
  usedPromo: boolean;
  usedCredit: boolean;
  pickupCode: string;
  demoDate: string;
  expiresAtMs: number;
  reservationMinutes: number;
}

export interface CrmContact {
  /** Email demo usata come chiave primaria stabile */
  id: string;
  email: string;
  contactCode: string;
  firstName: string;
  lastName: string;
  ateneo: string;
  fasciaEta: AgeBracket;
  tipoDiFrequentazione: AttendanceType;
  canaleDiProvenienza: string;
  codiceMetaPrezzoAttivato: boolean;
  numeroAcquisti: number;
  contenutiVisti: string[];
  lifecycleStage: LifecycleStage;
  iscrittoPrimaFila: boolean;
  appAttivata: boolean;
  prenotazioneAttiva: boolean;
  codiceMetaPrezzoUsato: boolean;
  dataPrimoAcquisto: string | null;
  dataSecondoAcquisto: string | null;
  dataUltimoAcquisto: string | null;
  acquistiClassic30Giorni: number;
  statoPassSessione: PassSessioneStatus;
  creditiPassSessioneResidui: number | null;
  dataAcquistoPassSessione: string | null;
  dataScadenzaPassSessione: string | null;
  numeroPassSessioneAcquistati: number;
  dataUltimoAcquistoPassSessione: string | null;
  riacquistoPassEntro60Giorni: boolean;
  acquistiSerali?: number;
  giorniProssimaSessioneEsami?: number | null;
  recordDemo: boolean;
  /** Distinzione snapshot 31/03/2027 vs record creati in sessione demo */
  isSnapshotSeed: boolean;
  snapshotDate: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  consents?: {
    service: boolean;
    primaFilaPromo: boolean;
    dropNotifications: boolean;
  };
  activeReservation?: ActiveReservationInfo | null;
}

export interface SimulatedOrderRecord {
  id: string;
  contactId: string;
  contactName: string;
  dishName: string;
  category: 'Classic' | 'Trend';
  pricePaid: number;
  usedPromo: boolean;
  usedPassSessioneCredit: boolean;
  status: 'pagato_e_ritirato' | 'rimborsato';
  demoDate: string;
  createdAtIso: string;
}

export interface B2BDeal {
  id: string;
  title: string;
  organization: string;
  stage: DealStage;
  probability: number;
  estimatedCorners: number;
  owner: string;
  updatedAt: string;
  notes: string;
}

export interface DealAuditLog {
  id: string;
  dealId: string;
  dealTitle: string;
  fromStage: DealStage;
  toStage: DealStage;
  note: string;
  timestamp: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  description: string;
  campus: string;
  contactId: string;
  contactLabel: string;
  category: 'Erogazione distributore' | 'Pagamento / Promo' | 'Pass Sessione' | 'Altro';
  status: 'Aperto' | 'Risolto';
  createdAt: string;
  resolvedAt?: string;
  resolutionNote?: string;
}

export interface CrmSimEvent {
  id: string;
  eventType:
    | 'prima_fila_submitted'
    | 'app_activated'
    | 'content_viewed'
    | 'promo_activated'
    | 'meal_reserved'
    | 'reservation_expired'
    | 'order_paid'
    | 'order_collected'
    | 'order_refunded'
    | 'pass_sessione_purchased'
    | 'pass_sessione_expired'
    | 'pass_sessione_reminder'
    | 'ticket_opened'
    | 'ticket_resolved';
  contactId: string;
  contactLabel: string;
  detail: string;
  triggerProposed: string;
  automationStatus: 'simulato';
  demoDate: string;
  timestamp: string;
}

export interface CrmModuleState {
  schemaVersion: number;
  demoDate: string;
  contacts: CrmContact[];
  simulatedOrders: SimulatedOrderRecord[];
  deals: B2BDeal[];
  dealLogs: DealAuditLog[];
  tickets: SupportTicket[];
  events: CrmSimEvent[];
  eventSeq: number;
  orderSeq: number;
}

export const PILOT_CAMPUSES = [
  'Politecnico - Leonardo',
  'Universita di Milano-Bicocca',
] as const;

export const DEAL_STAGES: { stage: DealStage; probability: number; criteria: string }[] = [
  {
    stage: 'Primo contatto',
    probability: 10,
    criteria: 'Richiesta inviata a segreteria/direzione spazio campus o primo scambio email.',
  },
  {
    stage: 'Incontro',
    probability: 20,
    criteria: 'Call o meeting conoscitivo fissato con referente universitario o concessionario.',
  },
  {
    stage: 'Sopralluogo',
    probability: 40,
    criteria: 'Verifica tecnica presa elettrica, metratura per distributore + Heating Station, flussi e connettività.',
  },
  {
    stage: 'Proposta inviata',
    probability: 60,
    criteria: 'Offerta economica e bozza convenzione Corner condivise con l’ateneo.',
  },
  {
    stage: 'Accordo firmato',
    probability: 100,
    criteria: 'Contratto sottoscritto e pianificazione installazione Corner.',
  },
  {
    stage: 'Non interessato',
    probability: 0,
    criteria: 'Trattativa chiusa o rinviata per assenza di spazi/autorizzazioni.',
  },
];

export const CRM_SCHEMA_VERSION = 3;
export const SNAPSHOT_DATE_ISO = '2027-03-31';
export const DEFAULT_DEMO_DATE_ISO = '2027-03-03';
export const LAUNCH_START_ISO = '2027-03-01';
export const LAUNCH_END_ISO = '2027-03-07';
export const SEEDED_BASE_ORDERS_COUNT = 23;

export function formatItalianDate(iso: string | null | undefined): string {
  if (!iso || !iso.trim()) return '—';
  const clean = iso.trim().slice(0, 10);
  const parts = clean.split('-');
  if (parts.length !== 3) return iso;
  const [y, m, d] = parts;
  return `${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`;
}

export function addDaysIso(baseIso: string, days: number): string {
  const clean = baseIso.trim().slice(0, 10);
  const baseDate = new Date(`${clean}T12:00:00.000Z`);
  if (Number.isNaN(baseDate.getTime())) return baseIso;
  baseDate.setUTCDate(baseDate.getUTCDate() + days);
  return baseDate.toISOString().slice(0, 10);
}

export function diffDaysIso(fromIso: string | null | undefined, toIso: string | null | undefined): number | null {
  if (!fromIso || !toIso) return null;
  const fromDate = new Date(`${fromIso.trim().slice(0, 10)}T12:00:00.000Z`);
  const toDate = new Date(`${toIso.trim().slice(0, 10)}T12:00:00.000Z`);
  if (Number.isNaN(fromDate.getTime()) || Number.isNaN(toDate.getTime())) return null;
  return Math.round((toDate.getTime() - fromDate.getTime()) / (24 * 60 * 60 * 1000));
}

export function normalizeCampusName(value: string): string {
  const cleaned = value.trim();
  if (cleaned === 'Politecnico – Leonardo') return 'Politecnico - Leonardo';
  if (cleaned === 'Milano-Bicocca' || cleaned === 'Università di Milano-Bicocca') {
    return 'Universita di Milano-Bicocca';
  }
  return cleaned;
}

export function isTargetAge(age: AgeBracket): boolean {
  return (TARGET_AGE_BRACKETS as readonly AgeBracket[]).includes(age);
}

export function isWithinLaunchPromoWindow(demoDateIso: string): boolean {
  const day = demoDateIso.trim().slice(0, 10);
  return day >= LAUNCH_START_ISO && day <= LAUNCH_END_ISO;
}

export function parseCsvBool(raw: string | undefined): boolean {
  return (raw ?? '').trim().toLowerCase() === 'true';
}

export function parseCsvInt(raw: string | undefined, fallback = 0): number {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return fallback;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function parseCsvNullableInt(raw: string | undefined): number | null {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

export function parseViewedContents(raw: string | undefined): string[] {
  if (!raw || !raw.trim()) return [];
  return raw
    .split(';')
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeAgeBracket(raw: string | undefined): AgeBracket {
  const cleaned = (raw ?? '').trim();
  if ((AGE_BRACKETS as readonly string[]).includes(cleaned)) {
    return cleaned as AgeBracket;
  }
  return '18-24';
}

function normalizeAttendanceType(raw: string | undefined): AttendanceType {
  const cleaned = (raw ?? '').trim();
  if (cleaned === 'Bootcamp') return 'Bootcamp';
  if (cleaned === 'Visita occasionale' || cleaned === 'Personale o altro') {
    return 'Visita occasionale';
  }
  return 'Laurea';
}

function normalizePassSessioneStatus(raw: string | undefined): PassSessioneStatus {
  const cleaned = (raw ?? '').trim();
  if (cleaned === 'Attivo') return 'Attivo';
  if (cleaned === 'Esaurito') return 'Esaurito';
  if (cleaned === 'Scaduto' || cleaned === 'Disdetto') return 'Scaduto';
  return 'Non attivo';
}

export function parseContactsCsv(csvText: string = CONTACTS_CSV_RAW): CrmContact[] {
  const normalized = csvText.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim();
  const lines = normalized.split('\n').filter((line) => line.trim().length > 0);
  if (lines.length < 2) return [];

  const dataLines = lines.slice(1);
  return dataLines.map((line, idx) => {
    const cols = line.split(',').map((c) => c.trim());
    const email = (cols[2] ?? `demo${idx + 1}@example.invalid`).toLowerCase();

    const stageRaw = cols[10] ?? 'Lead';
    const lifecycleStage: LifecycleStage =
      stageRaw === 'Customer' ||
      stageRaw === 'Sales Qualified Lead' ||
      stageRaw === 'Marketing Qualified Lead' ||
      stageRaw === 'Other'
        ? stageRaw
        : 'Lead';

    return {
      id: email,
      email,
      contactCode: `DB-${String(idx + 1).padStart(2, '0')}`,
      firstName: cols[0] ?? '',
      lastName: cols[1] ?? '',
      ateneo: cols[3] ?? 'Altro',
      fasciaEta: normalizeAgeBracket(cols[4]),
      tipoDiFrequentazione: normalizeAttendanceType(cols[5]),
      canaleDiProvenienza: cols[6] ?? 'Organico social',
      codiceMetaPrezzoAttivato: parseCsvBool(cols[7]),
      numeroAcquisti: parseCsvInt(cols[8], 0),
      contenutiVisti: parseViewedContents(cols[9]),
      lifecycleStage,
      iscrittoPrimaFila: parseCsvBool(cols[11]),
      appAttivata: parseCsvBool(cols[12]),
      prenotazioneAttiva: parseCsvBool(cols[13]),
      codiceMetaPrezzoUsato: parseCsvBool(cols[14]),
      dataPrimoAcquisto: cols[15] ? cols[15] : null,
      dataSecondoAcquisto: cols[16] ? cols[16] : null,
      dataUltimoAcquisto: cols[17] ? cols[17] : null,
      acquistiClassic30Giorni: parseCsvInt(cols[18], 0),
      statoPassSessione: normalizePassSessioneStatus(cols[19]),
      creditiPassSessioneResidui: parseCsvNullableInt(cols[20]),
      dataAcquistoPassSessione: cols[21] ? cols[21] : null,
      dataScadenzaPassSessione: cols[22] ? cols[22] : null,
      numeroPassSessioneAcquistati: parseCsvInt(cols[23], 0),
      dataUltimoAcquistoPassSessione: cols[24] ? cols[24] : null,
      riacquistoPassEntro60Giorni: parseCsvBool(cols[25]),
      acquistiSerali: 0,
      giorniProssimaSessioneEsami: null,
      recordDemo: parseCsvBool(cols[26]),
      isSnapshotSeed: true,
      snapshotDate: SNAPSHOT_DATE_ISO,
      activeReservation: null,
    };
  });
}

export interface ContactClassification {
  isInternal: boolean;
  isPilotCampus: boolean;
  isTargetAge: boolean;
  isTargetAttendance: boolean;
  isFit: boolean;
  isActivePassHolder: boolean;
  segment: ContactSegment;
}

export function classifyContact(contact: CrmContact): ContactClassification {
  const isInternal = contact.lifecycleStage === 'Other' || contact.ateneo === 'Altro';
  const normalizedAteneo = normalizeCampusName(contact.ateneo);
  const isPilotCampus = (PILOT_CAMPUSES as readonly string[]).includes(normalizedAteneo);
  const ageOk = isTargetAge(contact.fasciaEta);
  const attendanceOk = (FIT_ATTENDANCE_TYPES as readonly AttendanceType[]).includes(
    contact.tipoDiFrequentazione
  );
  const isFit = !isInternal && isPilotCampus && ageOk && attendanceOk;
  const isActivePassHolder = isFit && contact.statoPassSessione === 'Attivo';

  if (!isFit) {
    return {
      isInternal,
      isPilotCampus,
      isTargetAge: ageOk,
      isTargetAttendance: attendanceOk,
      isFit: false,
      isActivePassHolder: false,
      segment: 'Nessuno',
    };
  }

  // Loyal: FIT + Classic 30gg >= 3 + nessun Pass Sessione attivo
  if (contact.acquistiClassic30Giorni >= 3 && contact.statoPassSessione !== 'Attivo') {
    return {
      isInternal,
      isPilotCampus,
      isTargetAge: ageOk,
      isTargetAttendance: attendanceOk,
      isFit: true,
      isActivePassHolder: false,
      segment: 'Loyal',
    };
  }

  // Hungry: FIT + Prima Fila=true + 0 ordini + app attiva + (codice attivato OR prenotazione attiva)
  if (
    contact.iscrittoPrimaFila &&
    contact.numeroAcquisti === 0 &&
    contact.appAttivata &&
    (contact.codiceMetaPrezzoAttivato || contact.prenotazioneAttiva)
  ) {
    return {
      isInternal,
      isPilotCampus,
      isTargetAge: ageOk,
      isTargetAttendance: attendanceOk,
      isFit: true,
      isActivePassHolder,
      segment: 'Hungry',
    };
  }

  // Curious: FIT + Prima Fila=true + 0 ordini + codice attivato=false + prenotazione attiva=false
  if (
    contact.iscrittoPrimaFila &&
    contact.numeroAcquisti === 0 &&
    !contact.codiceMetaPrezzoAttivato &&
    !contact.prenotazioneAttiva
  ) {
    return {
      isInternal,
      isPilotCampus,
      isTargetAge: ageOk,
      isTargetAttendance: attendanceOk,
      isFit: true,
      isActivePassHolder,
      segment: 'Curious',
    };
  }

  return {
    isInternal,
    isPilotCampus,
    isTargetAge: ageOk,
    isTargetAttendance: attendanceOk,
    isFit: true,
    isActivePassHolder,
    segment: 'Nessuno',
  };
}

export function isEligibleForPassSessioneProposal(contact: CrmContact): boolean {
  const cls = classifyContact(contact);
  if (!cls.isFit || contact.statoPassSessione === 'Attivo') return false;
  const ruleClassic = contact.acquistiClassic30Giorni >= 3;
  const ruleEveningExam =
    (contact.acquistiSerali ?? 0) >= 2 &&
    contact.giorniProssimaSessioneEsami !== null &&
    contact.giorniProssimaSessioneEsami !== undefined &&
    contact.giorniProssimaSessioneEsami <= 14;
  return ruleClassic || ruleEveningExam;
}

export interface CrmSummaryMetrics {
  totalContacts: number;
  externalContacts: number;
  internalContacts: number;
  pilotCampusCount: number;
  customerCount: number;
  totalValidOrders: number;
  lifecycleCounts: Record<LifecycleStage, number>;
  segmentCounts: {
    curious: number;
    hungry: number;
    loyal: number;
    activePassHolders: number;
    fitTotal: number;
  };
  primaFilaEligibleSignups: number;
  primaFilaCustomers: number;
  primaFilaActiveCodesCount: number;
  primaFilaRedeemedCodesCount: number;
  activePassSessioneCount: number;
  totalPassSessionePurchased: number;
  passRepurchaseCount60d: number;
  passMatureCohortCount60d: number;
  passRepurchaseRate60d: number | null;
}

export function computeCrmSummary(
  contacts: CrmContact[],
  referenceDateIso: string = SNAPSHOT_DATE_ISO
): CrmSummaryMetrics {
  const lifecycleCounts: Record<LifecycleStage, number> = {
    Lead: 0,
    'Marketing Qualified Lead': 0,
    'Sales Qualified Lead': 0,
    Customer: 0,
    Other: 0,
  };

  let pilotCampusCount = 0;
  let totalValidOrders = 0;
  let internalContacts = 0;
  let externalContacts = 0;
  let curious = 0;
  let hungry = 0;
  let loyal = 0;
  let activePassHolders = 0;
  let fitTotal = 0;
  let primaFilaEligibleSignups = 0;
  let primaFilaCustomers = 0;
  let primaFilaActiveCodesCount = 0;
  let primaFilaRedeemedCodesCount = 0;
  let activePassSessioneCount = 0;
  let totalPassSessionePurchased = 0;
  let passRepurchaseCount60d = 0;
  let passMatureCohortCount60d = 0;

  for (const contact of contacts) {
    lifecycleCounts[contact.lifecycleStage] += 1;
    const cls = classifyContact(contact);

    if (cls.isInternal) {
      internalContacts += 1;
      continue;
    }

    externalContacts += 1;
    if (cls.isPilotCampus) pilotCampusCount += 1;
    if (cls.isFit) fitTotal += 1;
    if (cls.segment === 'Curious') curious += 1;
    if (cls.segment === 'Hungry') hungry += 1;
    if (cls.segment === 'Loyal') loyal += 1;
    if (cls.isActivePassHolder) activePassHolders += 1;

    totalValidOrders += Math.max(0, contact.numeroAcquisti);

    if (contact.iscrittoPrimaFila) {
      primaFilaEligibleSignups += 1;
      if (contact.lifecycleStage === 'Customer') primaFilaCustomers += 1;
    }
    if (contact.codiceMetaPrezzoAttivato) primaFilaActiveCodesCount += 1;
    if (contact.codiceMetaPrezzoUsato) primaFilaRedeemedCodesCount += 1;
    if (contact.statoPassSessione === 'Attivo') activePassSessioneCount += 1;
    totalPassSessionePurchased += Math.max(0, contact.numeroPassSessioneAcquistati ?? 0);

    if (contact.dataAcquistoPassSessione) {
      const cohortAge = diffDaysIso(contact.dataAcquistoPassSessione, referenceDateIso);
      if (cohortAge !== null && cohortAge >= 60) {
        passMatureCohortCount60d += 1;
        if (contact.riacquistoPassEntro60Giorni || contact.numeroPassSessioneAcquistati >= 2) {
          passRepurchaseCount60d += 1;
        }
      }
    }
  }

  const passRepurchaseRate60d =
    passMatureCohortCount60d > 0
      ? Number(((passRepurchaseCount60d / passMatureCohortCount60d) * 100).toFixed(1))
      : null;

  return {
    totalContacts: contacts.length,
    externalContacts,
    internalContacts,
    pilotCampusCount,
    customerCount: lifecycleCounts.Customer,
    totalValidOrders,
    lifecycleCounts,
    segmentCounts: {
      curious,
      hungry,
      loyal,
      activePassHolders,
      fitTotal,
    },
    primaFilaEligibleSignups,
    primaFilaCustomers,
    primaFilaActiveCodesCount,
    primaFilaRedeemedCodesCount,
    activePassSessioneCount,
    totalPassSessionePurchased,
    passRepurchaseCount60d,
    passMatureCohortCount60d,
    passRepurchaseRate60d,
  };
}

export function createInitialDeals(): B2BDeal[] {
  return [
    {
      id: 'deal-statale-01',
      title: 'Statale – nuovo distributore',
      organization: 'Università degli Studi di Milano (Statale)',
      stage: 'Incontro',
      probability: 20,
      estimatedCorners: 1,
      owner: 'Partnership Lead (Demo)',
      updatedAt: '2027-03-31',
      notes: 'Primo incontro esplorativo per area studio centrale; non collegato a contatti B2C.',
    },
    {
      id: 'deal-polimi-01',
      title: 'Politecnico Leonardo – Edificio pilota',
      organization: 'Politecnico di Milano',
      stage: 'Proposta inviata',
      probability: 60,
      estimatedCorners: 1,
      owner: 'Operations Lead (Demo)',
      updatedAt: '2027-03-31',
      notes:
        'Proposta tecnica con distributore automatico refrigerato, postazione Heating Station separata con 5 microonde simultanei, sgabelli verde lime e grafica Dirty Break Corner.',
    },
    {
      id: 'deal-bocconi-01',
      title: 'Bocconi – espansione Q3 2027',
      organization: 'Università Bocconi',
      stage: 'Primo contatto',
      probability: 10,
      estimatedCorners: 1,
      owner: 'Growth Lead (Demo)',
      updatedAt: '2027-03-31',
      notes: 'Contatto iniziale in attesa della validazione dei due campus pilota.',
    },
  ];
}

export function createInitialTickets(): SupportTicket[] {
  return [
    {
      id: 'TCK-001',
      subject: 'Sportello distributore refrigerato non aperto dopo ritiro',
      description:
        'Esempio fittizio: segnalazione al Corner Bicocca U6 durante il ritiro serale; verifica log sensore distributore refrigerato e rimborso/credito simulato.',
      campus: 'Universita di Milano-Bicocca',
      contactId: 'federico.moretti@esempio.it',
      contactLabel: 'Federico Moretti (Demo)',
      category: 'Erogazione distributore',
      status: 'Aperto',
      createdAt: '2027-03-31T18:10:00.000Z',
    },
  ];
}

export function createInitialCrmState(): CrmModuleState {
  return {
    schemaVersion: CRM_SCHEMA_VERSION,
    demoDate: DEFAULT_DEMO_DATE_ISO,
    contacts: parseContactsCsv(CONTACTS_CSV_RAW),
    simulatedOrders: [],
    deals: createInitialDeals(),
    dealLogs: [],
    tickets: createInitialTickets(),
    events: [],
    eventSeq: 0,
    orderSeq: 0,
  };
}

function migrateLegacyContact(raw: Record<string, unknown>, seedFallback?: CrmContact): CrmContact {
  const email = String(raw.email ?? raw.id ?? seedFallback?.email ?? '').toLowerCase();
  const lifecycleStage = (raw.lifecycleStage as LifecycleStage) ?? seedFallback?.lifecycleStage ?? 'Lead';
  const ateneo = String(raw.ateneo ?? seedFallback?.ateneo ?? 'Altro');
  const isInternal = lifecycleStage === 'Other' || ateneo === 'Altro';

  let fasciaEta: AgeBracket;
  if (typeof raw.fasciaEta === 'string' && (AGE_BRACKETS as readonly string[]).includes(raw.fasciaEta)) {
    fasciaEta = raw.fasciaEta as AgeBracket;
  } else if (seedFallback) {
    fasciaEta = seedFallback.fasciaEta;
  } else if (isInternal) {
    fasciaEta = 'Non applicabile';
  } else if (raw.tipoDiCorso === 'Magistrale' || raw.tipoDiCorso === 'Dottorato') {
    fasciaEta = '25-34';
  } else if (raw.tipoDiCorso === 'Personale o altro') {
    fasciaEta = 'Over 34';
  } else {
    fasciaEta = '18-24';
  }

  let tipoDiFrequentazione: AttendanceType;
  if (
    typeof raw.tipoDiFrequentazione === 'string' &&
    (ATTENDANCE_TYPES as readonly string[]).includes(raw.tipoDiFrequentazione)
  ) {
    tipoDiFrequentazione = raw.tipoDiFrequentazione as AttendanceType;
  } else if (seedFallback) {
    tipoDiFrequentazione = seedFallback.tipoDiFrequentazione;
  } else if (raw.tipoDiCorso === 'Dottorato') {
    tipoDiFrequentazione = 'Bootcamp';
  } else if (raw.tipoDiCorso === 'Personale o altro') {
    tipoDiFrequentazione = 'Visita occasionale';
  } else {
    tipoDiFrequentazione = 'Laurea';
  }

  const rawPassStatus =
    typeof raw.statoPassSessione === 'string'
      ? raw.statoPassSessione
      : typeof raw.statoBreakPass === 'string'
      ? raw.statoBreakPass
      : seedFallback?.statoPassSessione ?? 'Non attivo';
  const statoPassSessione = normalizePassSessioneStatus(rawPassStatus);

  const rawCredits =
    typeof raw.creditiPassSessioneResidui === 'number'
      ? raw.creditiPassSessioneResidui
      : typeof raw.pastiResidui === 'number'
      ? Math.min(PASS_SESSIONE_CREDITS, Math.max(0, raw.pastiResidui))
      : seedFallback?.creditiPassSessioneResidui ?? null;

  const dataAcquisto =
    (raw.dataAcquistoPassSessione as string | null | undefined) ??
    seedFallback?.dataAcquistoPassSessione ??
    (statoPassSessione === 'Attivo' ? DEFAULT_DEMO_DATE_ISO : null);

  const dataScadenza =
    (raw.dataScadenzaPassSessione as string | null | undefined) ??
    (raw.dataRinnovoBreakPass as string | null | undefined) ??
    seedFallback?.dataScadenzaPassSessione ??
    (dataAcquisto ? addDaysIso(dataAcquisto, PASS_SESSIONE_VALIDITY_DAYS) : null);

  const numPurchased =
    typeof raw.numeroPassSessioneAcquistati === 'number'
      ? raw.numeroPassSessioneAcquistati
      : seedFallback?.numeroPassSessioneAcquistati ?? (statoPassSessione !== 'Non attivo' ? 1 : 0);

  const rawContents = Array.isArray(raw.contenutiVisti) ? raw.contenutiVisti.map(String) : [];
  const migratedContents = rawContents.map((item) =>
    item === 'Break Pass' ? 'Pass Sessione' : item
  );

  const legacyRes = raw.activeReservation as ActiveReservationInfo | null | undefined;
  const migratedRes = legacyRes
    ? {
        ...legacyRes,
        reservationMinutes:
          legacyRes.reservationMinutes ??
          (statoPassSessione === 'Attivo' ? PASS_RESERVATION_MINUTES : STANDARD_RESERVATION_MINUTES),
      }
    : null;

  return {
    id: email,
    email,
    contactCode: String(raw.contactCode ?? seedFallback?.contactCode ?? 'DB-00'),
    firstName: String(raw.firstName ?? seedFallback?.firstName ?? ''),
    lastName: String(raw.lastName ?? seedFallback?.lastName ?? ''),
    ateneo,
    fasciaEta,
    tipoDiFrequentazione,
    canaleDiProvenienza: String(raw.canaleDiProvenienza ?? seedFallback?.canaleDiProvenienza ?? 'Organico social'),
    codiceMetaPrezzoAttivato: Boolean(raw.codiceMetaPrezzoAttivato),
    numeroAcquisti: typeof raw.numeroAcquisti === 'number' ? raw.numeroAcquisti : 0,
    contenutiVisti: migratedContents,
    lifecycleStage,
    iscrittoPrimaFila: Boolean(raw.iscrittoPrimaFila),
    appAttivata: Boolean(raw.appAttivata),
    prenotazioneAttiva: Boolean(raw.prenotazioneAttiva),
    codiceMetaPrezzoUsato: Boolean(raw.codiceMetaPrezzoUsato),
    dataPrimoAcquisto: (raw.dataPrimoAcquisto as string | null) ?? null,
    dataSecondoAcquisto: (raw.dataSecondoAcquisto as string | null) ?? null,
    dataUltimoAcquisto: (raw.dataUltimoAcquisto as string | null) ?? null,
    acquistiClassic30Giorni:
      typeof raw.acquistiClassic30Giorni === 'number' ? raw.acquistiClassic30Giorni : 0,
    statoPassSessione,
    creditiPassSessioneResidui:
      statoPassSessione === 'Attivo' && rawCredits === 0
        ? 0
        : rawCredits,
    dataAcquistoPassSessione: dataAcquisto,
    dataScadenzaPassSessione: dataScadenza,
    numeroPassSessioneAcquistati: numPurchased,
    dataUltimoAcquistoPassSessione:
      (raw.dataUltimoAcquistoPassSessione as string | null | undefined) ?? dataAcquisto,
    riacquistoPassEntro60Giorni: Boolean(raw.riacquistoPassEntro60Giorni),
    acquistiSerali: typeof raw.acquistiSerali === 'number' ? raw.acquistiSerali : 0,
    giorniProssimaSessioneEsami:
      typeof raw.giorniProssimaSessioneEsami === 'number' ? raw.giorniProssimaSessioneEsami : null,
    recordDemo: raw.recordDemo !== undefined ? Boolean(raw.recordDemo) : true,
    isSnapshotSeed:
      raw.isSnapshotSeed !== undefined
        ? Boolean(raw.isSnapshotSeed)
        : Boolean(seedFallback?.isSnapshotSeed),
    snapshotDate: String(raw.snapshotDate ?? SNAPSHOT_DATE_ISO),
    utmSource: typeof raw.utmSource === 'string' ? raw.utmSource : undefined,
    utmMedium: typeof raw.utmMedium === 'string' ? raw.utmMedium : undefined,
    utmCampaign: typeof raw.utmCampaign === 'string' ? raw.utmCampaign : undefined,
    consents: raw.consents as CrmContact['consents'],
    activeReservation: migratedRes,
  };
}

export function migrateCrmState(rawCrm: unknown): CrmModuleState {
  const base = createInitialCrmState();
  if (!rawCrm || typeof rawCrm !== 'object') return base;
  const parsed = rawCrm as Record<string, unknown>;
  if (!Array.isArray(parsed.contacts) || parsed.contacts.length === 0) {
    return base;
  }

  const seedByEmail = new Map(base.contacts.map((c) => [c.email, c]));
  const migratedContacts = parsed.contacts.map((c) => {
    const rec = (c ?? {}) as Record<string, unknown>;
    const key = String(rec.email ?? rec.id ?? '').toLowerCase();
    return migrateLegacyContact(rec, seedByEmail.get(key));
  });

  const rawOrders = Array.isArray(parsed.simulatedOrders) ? parsed.simulatedOrders : [];
  const migratedOrders: SimulatedOrderRecord[] = rawOrders.map((o) => {
    const ord = o as Record<string, unknown>;
    return {
      id: String(ord.id ?? ''),
      contactId: String(ord.contactId ?? ''),
      contactName: String(ord.contactName ?? ''),
      dishName: ord.dishName === 'Loaded Power Bowl' ? 'Dubai Chocolate Pancakes' : String(ord.dishName ?? ''),
      category: ord.category === 'Trend' ? 'Trend' : 'Classic',
      pricePaid: typeof ord.pricePaid === 'number' ? ord.pricePaid : 6.9,
      usedPromo: Boolean(ord.usedPromo),
      usedPassSessioneCredit: Boolean(ord.usedPassSessioneCredit ?? ord.usedBreakPassCredit),
      status: ord.status === 'rimborsato' ? 'rimborsato' : 'pagato_e_ritirato',
      demoDate: String(ord.demoDate ?? DEFAULT_DEMO_DATE_ISO),
      createdAtIso: String(ord.createdAtIso ?? new Date().toISOString()),
    };
  });

  const rawDeals = Array.isArray(parsed.deals) ? (parsed.deals as B2BDeal[]) : base.deals;
  const migratedDeals = rawDeals.map((d) =>
    d.id === 'deal-polimi-01' && d.notes.includes('caldo/freddo')
      ? {
          ...d,
          notes:
            'Proposta tecnica con distributore automatico refrigerato, postazione Heating Station separata con 5 microonde simultanei, sgabelli verde lime e grafica Dirty Break Corner.',
        }
      : d
  );

  const rawTickets = Array.isArray(parsed.tickets) ? (parsed.tickets as Record<string, unknown>[]) : [];
  const migratedTickets: SupportTicket[] =
    rawTickets.length > 0
      ? rawTickets.map((t) => ({
          id: String(t.id ?? 'TCK-001'),
          subject: String(t.subject ?? ''),
          description: String(t.description ?? ''),
          campus: String(t.campus ?? 'Politecnico - Leonardo'),
          contactId: String(t.contactId ?? ''),
          contactLabel: String(t.contactLabel ?? ''),
          category:
            t.category === 'Break Pass'
              ? 'Pass Sessione'
              : ((t.category as SupportTicket['category']) ?? 'Altro'),
          status: t.status === 'Risolto' ? 'Risolto' : 'Aperto',
          createdAt: String(t.createdAt ?? SNAPSHOT_DATE_ISO),
          resolvedAt: typeof t.resolvedAt === 'string' ? t.resolvedAt : undefined,
          resolutionNote: typeof t.resolutionNote === 'string' ? t.resolutionNote : undefined,
        }))
      : base.tickets;

  const rawEvents = Array.isArray(parsed.events) ? (parsed.events as Record<string, unknown>[]) : [];
  const migratedEvents: CrmSimEvent[] = rawEvents.map((e) => {
    const rawType = String(e.eventType ?? 'content_viewed');
    const eventType: CrmSimEvent['eventType'] =
      rawType === 'break_pass_activated'
        ? 'pass_sessione_purchased'
        : rawType === 'break_pass_cancelled'
        ? 'pass_sessione_expired'
        : (rawType as CrmSimEvent['eventType']);
    return {
      id: String(e.id ?? ''),
      eventType,
      contactId: String(e.contactId ?? ''),
      contactLabel: String(e.contactLabel ?? ''),
      detail: String(e.detail ?? ''),
      triggerProposed: String(e.triggerProposed ?? ''),
      automationStatus: 'simulato',
      demoDate: String(e.demoDate ?? DEFAULT_DEMO_DATE_ISO),
      timestamp: String(e.timestamp ?? new Date().toISOString()),
    };
  });

  return {
    schemaVersion: CRM_SCHEMA_VERSION,
    demoDate: typeof parsed.demoDate === 'string' ? parsed.demoDate : base.demoDate,
    contacts: migratedContacts,
    simulatedOrders: migratedOrders,
    deals: migratedDeals,
    dealLogs: Array.isArray(parsed.dealLogs) ? (parsed.dealLogs as DealAuditLog[]) : [],
    tickets: migratedTickets,
    events: migratedEvents,
    eventSeq: typeof parsed.eventSeq === 'number' ? parsed.eventSeq : migratedEvents.length,
    orderSeq: typeof parsed.orderSeq === 'number' ? parsed.orderSeq : migratedOrders.length,
  };
}

export function readUtmFromSearch(search: string): {
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  originNote: string;
} {
  const params = new URLSearchParams(search || '');
  const utmSource = params.get('utm_source')?.trim() || '';
  const utmMedium = params.get('utm_medium')?.trim() || '';
  const utmCampaign = params.get('utm_campaign')?.trim() || '';

  if (!utmSource && !utmMedium && !utmCampaign) {
    return {
      utmSource: 'diretto_web_demo',
      utmMedium: 'landing_prima_fila',
      utmCampaign: 'lancio_milano_marzo_2027',
      originNote: 'Nessun parametro UTM nella URL: applicato contesto demo di default',
    };
  }

  return {
    utmSource: utmSource || 'non_specificato',
    utmMedium: utmMedium || 'non_specificato',
    utmCampaign: utmCampaign || 'non_specificato',
    originNote: 'Parametri UTM letti dalla query string della pagina',
  };
}

function addEvent(
  crm: CrmModuleState,
  payload: Omit<CrmSimEvent, 'id' | 'timestamp' | 'demoDate'>
): { events: CrmSimEvent[]; eventSeq: number } {
  const nextSeq = crm.eventSeq + 1;
  const newEvent: CrmSimEvent = {
    ...payload,
    id: `crm-evt-${nextSeq}-${Date.now().toString(36)}`,
    demoDate: crm.demoDate,
    timestamp: new Date().toISOString(),
  };
  return {
    events: [newEvent, ...crm.events],
    eventSeq: nextSeq,
  };
}

export interface PrimaFilaSimulationInput {
  firstName: string;
  lastName: string;
  email: string;
  ateneo: string;
  fasciaEta?: AgeBracket;
  tipoDiFrequentazione?: AttendanceType;
  canaleDiProvenienza: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  consentPromo: boolean;
  consentService: boolean;
}

export function simulatePrimaFilaSignup(
  crm: CrmModuleState,
  input: PrimaFilaSimulationInput
): { crm: CrmModuleState; contact: CrmContact; deduplicated: boolean } {
  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = crm.contacts.find((c) => c.id === normalizedEmail || c.email === normalizedEmail);

  const age = input.fasciaEta ?? '18-24';
  const attendance = input.tipoDiFrequentazione ?? 'Laurea';

  if (existing) {
    const updated: CrmContact = {
      ...existing,
      ateneo: normalizeCampusName(input.ateneo),
      fasciaEta: age,
      tipoDiFrequentazione: attendance,
      iscrittoPrimaFila: true,
      consents: {
        service: input.consentService,
        primaFilaPromo: input.consentPromo,
        dropNotifications: existing.consents?.dropNotifications ?? false,
      },
    };
    const nextContacts = crm.contacts.map((c) => (c.id === existing.id ? updated : c));
    return {
      crm: {
        ...crm,
        contacts: nextContacts,
      },
      contact: updated,
      deduplicated: true,
    };
  }

  const nextNumber = crm.contacts.length + 1;
  const isInternal = input.ateneo === 'Altro';
  const newContact: CrmContact = {
    id: normalizedEmail,
    email: normalizedEmail,
    contactCode: `DB-${String(nextNumber).padStart(2, '0')}`,
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    ateneo: normalizeCampusName(input.ateneo),
    fasciaEta: isInternal ? 'Non applicabile' : age,
    tipoDiFrequentazione: attendance,
    canaleDiProvenienza: input.canaleDiProvenienza,
    codiceMetaPrezzoAttivato: false,
    numeroAcquisti: 0,
    contenutiVisti: ['Prima Fila meta prezzo'],
    lifecycleStage: isInternal ? 'Other' : 'Lead',
    iscrittoPrimaFila: true,
    appAttivata: false,
    prenotazioneAttiva: false,
    codiceMetaPrezzoUsato: false,
    dataPrimoAcquisto: null,
    dataSecondoAcquisto: null,
    dataUltimoAcquisto: null,
    acquistiClassic30Giorni: 0,
    statoPassSessione: 'Non attivo',
    creditiPassSessioneResidui: null,
    dataAcquistoPassSessione: null,
    dataScadenzaPassSessione: null,
    numeroPassSessioneAcquistati: 0,
    dataUltimoAcquistoPassSessione: null,
    riacquistoPassEntro60Giorni: false,
    acquistiSerali: 0,
    giorniProssimaSessioneEsami: null,
    recordDemo: true,
    isSnapshotSeed: false,
    snapshotDate: crm.demoDate,
    utmSource: input.utmSource || 'diretto_web_demo',
    utmMedium: input.utmMedium || 'landing_prima_fila',
    utmCampaign: input.utmCampaign || 'lancio_milano_marzo_2027',
    consents: {
      service: input.consentService,
      primaFilaPromo: input.consentPromo,
      dropNotifications: false,
    },
    activeReservation: null,
  };

  const ev = addEvent(crm, {
    eventType: 'prima_fila_submitted',
    contactId: newContact.id,
    contactLabel: `${newContact.firstName} ${newContact.lastName} (${newContact.contactCode})`,
    detail: `Ateneo: ${newContact.ateneo} • Età: ${newContact.fasciaEta} • Frequentazione: ${newContact.tipoDiFrequentazione} • Canale: ${newContact.canaleDiProvenienza}`,
    triggerProposed: 'Trigger 1 — Welcome Prima Fila + codice -50% (3,45 € in finestra 1-7/03/2027)',
    automationStatus: 'simulato',
  });

  return {
    crm: {
      ...crm,
      contacts: [newContact, ...crm.contacts],
      events: ev.events,
      eventSeq: ev.eventSeq,
    },
    contact: newContact,
    deduplicated: false,
  };
}

export function simulateContactContentViewed(
  crm: CrmModuleState,
  contactId: string,
  contentLabel: string
): CrmModuleState {
  const target = crm.contacts.find((c) => c.id === contactId);
  if (!target) return crm;

  const nextViews = target.contenutiVisti.includes(contentLabel)
    ? target.contenutiVisti
    : [...target.contenutiVisti, contentLabel];

  const cls = classifyContact(target);
  const shouldPromoteMql =
    !cls.isInternal &&
    target.lifecycleStage === 'Lead' &&
    cls.isFit &&
    (nextViews.length >= 2 || contentLabel === 'Come funziona');

  const updated: CrmContact = {
    ...target,
    contenutiVisti: nextViews,
    lifecycleStage: shouldPromoteMql ? 'Marketing Qualified Lead' : target.lifecycleStage,
  };

  const ev = addEvent(crm, {
    eventType: 'content_viewed',
    contactId: target.id,
    contactLabel: `${target.firstName} ${target.lastName} (${target.contactCode})`,
    detail: `Contenuto visto: ${contentLabel}${shouldPromoteMql ? ' → avanzato a MQL' : ''}`,
    triggerProposed: 'Scoring comportamentale + nurturing contenuti campus',
    automationStatus: 'simulato',
  });

  return {
    ...crm,
    contacts: crm.contacts.map((c) => (c.id === contactId ? updated : c)),
    events: ev.events,
    eventSeq: ev.eventSeq,
  };
}

export function simulateContactAppActivated(crm: CrmModuleState, contactId: string): CrmModuleState {
  const target = crm.contacts.find((c) => c.id === contactId);
  if (!target) return crm;

  const updated: CrmContact = {
    ...target,
    appAttivata: true,
  };

  const ev = addEvent(crm, {
    eventType: 'app_activated',
    contactId: target.id,
    contactLabel: `${target.firstName} ${target.lastName} (${target.contactCode})`,
    detail: `App attivata su profilo ${target.contactCode} (${target.ateneo})`,
    triggerProposed: 'Onboarding app + sblocco attivazione codice Prima Fila',
    automationStatus: 'simulato',
  });

  return {
    ...crm,
    contacts: crm.contacts.map((c) => (c.id === contactId ? updated : c)),
    events: ev.events,
    eventSeq: ev.eventSeq,
  };
}

export function simulateContactPromoActivated(crm: CrmModuleState, contactId: string): CrmModuleState {
  const target = crm.contacts.find((c) => c.id === contactId);
  if (!target) return crm;

  const isOther = target.lifecycleStage === 'Other' || target.ateneo === 'Altro';
  const nextStage: LifecycleStage =
    target.lifecycleStage === 'Customer' || isOther
      ? target.lifecycleStage
      : 'Sales Qualified Lead';

  const updated: CrmContact = {
    ...target,
    appAttivata: true,
    codiceMetaPrezzoAttivato: true,
    lifecycleStage: nextStage,
  };

  const ev = addEvent(crm, {
    eventType: 'promo_activated',
    contactId: target.id,
    contactLabel: `${target.firstName} ${target.lastName} (${target.contactCode})`,
    detail: `Codice metà prezzo attivato (non ancora riscattato) • Lifecycle: ${nextStage}`,
    triggerProposed: 'Trigger promo attivata -> promemoria 48h se non riscattato',
    automationStatus: 'simulato',
  });

  return {
    ...crm,
    contacts: crm.contacts.map((c) => (c.id === contactId ? updated : c)),
    events: ev.events,
    eventSeq: ev.eventSeq,
  };
}

export function computeSimulatedDishPrice(
  contact: CrmContact,
  isTrend: boolean,
  demoDate: string
): { price: number; usedPromo: boolean; usedCredit: boolean; promoNote: string } {
  if (isTrend) {
    return {
      price: 8.9,
      usedPromo: false,
      usedCredit: false,
      promoNote: 'Trend del mese sempre a prezzo pieno (8,90 €; non incluso nei crediti Pass Sessione)',
    };
  }

  if (contact.statoPassSessione === 'Attivo' && (contact.creditiPassSessioneResidui ?? 0) > 0) {
    return {
      price: 0,
      usedPromo: false,
      usedCredit: true,
      promoNote: '1 credito Pass Sessione scalato (valore equiv. 5,98 € su carnet 29,90 €)',
    };
  }

  const inLaunchWindow = isWithinLaunchPromoWindow(demoDate);
  const eligibleForPrimaFilaPromo =
    inLaunchWindow &&
    contact.iscrittoPrimaFila &&
    contact.codiceMetaPrezzoAttivato &&
    !contact.codiceMetaPrezzoUsato;

  if (eligibleForPrimaFilaPromo) {
    return {
      price: 3.45,
      usedPromo: true,
      usedCredit: false,
      promoNote: 'Promo Prima Fila -50% applicata (finestra 1-7/03/2027)',
    };
  }

  return {
    price: 6.9,
    usedPromo: false,
    usedCredit: false,
    promoNote: inLaunchWindow
      ? 'Prezzo pieno Classic 6,90 € (promo già riscattata o non attivata)'
      : 'Prezzo pieno Classic 6,90 € (fuori finestra lancio 1-7/03/2027)',
  };
}

export function getContactReservationMinutes(contact: CrmContact): number {
  return contact.statoPassSessione === 'Attivo'
    ? PASS_RESERVATION_MINUTES
    : STANDARD_RESERVATION_MINUTES;
}

export function simulateContactMealReservation(
  crm: CrmModuleState,
  contactId: string,
  dish: { id: string; name: string; isTrend: boolean },
  nowMs: number = Date.now()
): { crm: CrmModuleState; error?: string } {
  const target = crm.contacts.find((c) => c.id === contactId);
  if (!target) return { crm, error: 'Contatto non trovato' };
  if (target.prenotazioneAttiva && target.activeReservation) {
    const mins = target.activeReservation.reservationMinutes ?? STANDARD_RESERVATION_MINUTES;
    return { crm, error: `Prenotazione di ${mins} minuti già attiva per questo contatto` };
  }
  if (dish.isTrend && target.statoPassSessione !== 'Attivo') {
    return { crm, error: 'Il piatto Trend richiede Pass Sessione attivo per l’accesso anticipato 48h' };
  }

  const pricing = computeSimulatedDishPrice(target, dish.isTrend, crm.demoDate);
  const reservationMinutes = getContactReservationMinutes(target);
  const nextSeq = crm.orderSeq + 1;
  const pickupCode = `DB-CRM-${String(nextSeq).padStart(3, '0')}`;

  const reservation: ActiveReservationInfo = {
    id: `res-${nextSeq}-${nowMs}`,
    dishId: dish.id,
    dishName: dish.name,
    isTrend: dish.isTrend,
    price: pricing.price,
    usedPromo: pricing.usedPromo,
    usedCredit: pricing.usedCredit,
    pickupCode,
    demoDate: crm.demoDate,
    expiresAtMs: nowMs + reservationMinutes * 60 * 1000,
    reservationMinutes,
  };

  const isOther = target.lifecycleStage === 'Other' || target.ateneo === 'Altro';
  const nextStage: LifecycleStage =
    target.lifecycleStage === 'Customer' || isOther
      ? target.lifecycleStage
      : 'Sales Qualified Lead';

  const updated: CrmContact = {
    ...target,
    appAttivata: true,
    prenotazioneAttiva: true,
    lifecycleStage: nextStage,
    activeReservation: reservation,
  };

  const ev = addEvent(crm, {
    eventType: 'meal_reserved',
    contactId: target.id,
    contactLabel: `${target.firstName} ${target.lastName} (${target.contactCode})`,
    detail: `${dish.name} prenotato per ${reservationMinutes} min (${pickupCode})${
      reservationMinutes === PASS_RESERVATION_MINUTES ? ' · Prioritaria Pass Sessione' : ''
    } • ${pricing.promoNote}`,
    triggerProposed:
      reservationMinutes === PASS_RESERVATION_MINUTES
        ? 'Trigger 2 — Prenotazione prioritaria 30 min (Pass Sessione) + ritiro al distributore e riscaldamento in 1 dei 5 microonde'
        : 'Trigger 2 — Countdown 15 min + ritiro al distributore e riscaldamento in 1 dei 5 microonde',
    automationStatus: 'simulato',
  });

  return {
    crm: {
      ...crm,
      contacts: crm.contacts.map((c) => (c.id === contactId ? updated : c)),
      events: ev.events,
      eventSeq: ev.eventSeq,
      orderSeq: nextSeq,
    },
  };
}

export function simulateContactReservationExpired(
  crm: CrmModuleState,
  contactId: string
): CrmModuleState {
  const target = crm.contacts.find((c) => c.id === contactId);
  if (!target || !target.prenotazioneAttiva) return crm;

  const mins = target.activeReservation?.reservationMinutes ?? getContactReservationMinutes(target);
  const dishLabel = target.activeReservation?.dishName ?? 'Pasto riservato';
  const updated: CrmContact = {
    ...target,
    prenotazioneAttiva: false,
    activeReservation: null,
  };

  const ev = addEvent(crm, {
    eventType: 'reservation_expired',
    contactId: target.id,
    contactLabel: `${target.firstName} ${target.lastName} (${target.contactCode})`,
    detail: `Prenotazione ${mins} min scaduta per ${dishLabel}; nessun ordine contato`,
    triggerProposed: 'Liberazione slot distributore refrigerato + nudge recupero prenotazione',
    automationStatus: 'simulato',
  });

  return {
    ...crm,
    contacts: crm.contacts.map((c) => (c.id === contactId ? updated : c)),
    events: ev.events,
    eventSeq: ev.eventSeq,
  };
}

export function simulateContactOrderPaidAndCollected(
  crm: CrmModuleState,
  contactId: string,
  dish: { id: string; name: string; isTrend: boolean } = {
    id: 'burger',
    name: 'Smoky Beef Burger',
    isTrend: false,
  }
): { crm: CrmModuleState; order: SimulatedOrderRecord | null } {
  const target = crm.contacts.find((c) => c.id === contactId);
  if (!target) return { crm, order: null };

  const activeRes = target.activeReservation;
  const effectiveDish = activeRes
    ? { id: activeRes.dishId, name: activeRes.dishName, isTrend: activeRes.isTrend }
    : dish;

  const pricing = activeRes
    ? {
        price: activeRes.price,
        usedPromo: activeRes.usedPromo,
        usedCredit: activeRes.usedCredit,
        promoNote: activeRes.usedPromo
          ? 'Promo Prima Fila 3,45 € riscattata'
          : activeRes.usedCredit
          ? 'Credito Pass Sessione scalato'
          : `${activeRes.price.toFixed(2).replace('.', ',')} €`,
      }
    : computeSimulatedDishPrice(target, effectiveDish.isTrend, crm.demoDate);

  const nextOrderSeq = crm.orderSeq + 1;
  const orderDate = activeRes?.demoDate ?? crm.demoDate;
  const newOrderCount = target.numeroAcquisti + 1;
  const isFirstPurchase = target.numeroAcquisti === 0;
  const isSecondPurchase = target.numeroAcquisti === 1;

  const isOther = target.lifecycleStage === 'Other' || target.ateneo === 'Altro';
  const nextStage: LifecycleStage = isOther ? 'Other' : 'Customer';

  const nextClassic30gg = effectiveDish.isTrend
    ? target.acquistiClassic30Giorni
    : target.acquistiClassic30Giorni + 1;

  const nextCreditsResidui =
    pricing.usedCredit && target.creditiPassSessioneResidui !== null
      ? Math.max(0, target.creditiPassSessioneResidui - 1)
      : target.creditiPassSessioneResidui;

  const nextPassStatus: PassSessioneStatus =
    pricing.usedCredit && nextCreditsResidui === 0
      ? 'Esaurito'
      : target.statoPassSessione;

  const updated: CrmContact = {
    ...target,
    appAttivata: true,
    prenotazioneAttiva: false,
    activeReservation: null,
    codiceMetaPrezzoUsato: target.codiceMetaPrezzoUsato || pricing.usedPromo,
    numeroAcquisti: newOrderCount,
    acquistiClassic30Giorni: nextClassic30gg,
    creditiPassSessioneResidui: nextCreditsResidui,
    statoPassSessione: nextPassStatus,
    lifecycleStage: nextStage,
    dataPrimoAcquisto: target.dataPrimoAcquisto ?? (isFirstPurchase ? orderDate : target.dataPrimoAcquisto),
    dataSecondoAcquisto:
      target.dataSecondoAcquisto ?? (isSecondPurchase ? orderDate : target.dataSecondoAcquisto),
    dataUltimoAcquisto: orderDate,
  };

  const orderRecord: SimulatedOrderRecord = {
    id: `ORD-SIM-${String(nextOrderSeq).padStart(3, '0')}`,
    contactId: target.id,
    contactName: `${target.firstName} ${target.lastName}`,
    dishName: effectiveDish.name,
    category: effectiveDish.isTrend ? 'Trend' : 'Classic',
    pricePaid: pricing.price,
    usedPromo: pricing.usedPromo,
    usedPassSessioneCredit: pricing.usedCredit,
    status: 'pagato_e_ritirato',
    demoDate: orderDate,
    createdAtIso: new Date().toISOString(),
  };

  const evPaid = addEvent(crm, {
    eventType: 'order_paid',
    contactId: target.id,
    contactLabel: `${target.firstName} ${target.lastName} (${target.contactCode})`,
    detail: `Ordine ${orderRecord.id}: ${effectiveDish.name} • ${pricing.price.toFixed(2).replace('.', ',')} € (${pricing.promoNote})`,
    triggerProposed: isFirstPurchase
      ? 'Trigger 3 — Primo acquisto completato (uscita da conversione → Customer)'
      : 'Trigger 4 — Riacquisto registrato (stesso Customer, +1 ordine)',
    automationStatus: 'simulato',
  });

  const nextCrmMid: CrmModuleState = {
    ...crm,
    events: evPaid.events,
    eventSeq: evPaid.eventSeq,
  };

  const shouldProposePass = isEligibleForPassSessioneProposal(updated);
  const triggerCollected =
    pricing.usedCredit && nextPassStatus === 'Esaurito'
      ? 'Trigger 7 — 5/5 crediti Pass Sessione esauriti: invito acquisto nuovo carnet (29,90 €)'
      : shouldProposePass
      ? 'Trigger 6 — Soglia >= 3 Classic in 30 gg raggiunta: proposta carnet Pass Sessione (29,90 €, 5 pasti)'
      : 'Trigger 4 — Richiesta feedback post-ritiro & riscaldamento alla Heating Station';

  const evCollected = addEvent(nextCrmMid, {
    eventType: 'order_collected',
    contactId: target.id,
    contactLabel: `${target.firstName} ${target.lastName} (${target.contactCode})`,
    detail: `Ritiro confermato al distributore refrigerato per ${effectiveDish.name} (${formatItalianDate(orderDate)}). Riscaldamento in 1 dei 5 microonde.${
      pricing.usedCredit && nextCreditsResidui !== null
        ? ` Crediti Pass residui: ${nextCreditsResidui}/5.`
        : ''
    }`,
    triggerProposed: triggerCollected,
    automationStatus: 'simulato',
  });

  return {
    crm: {
      ...nextCrmMid,
      contacts: crm.contacts.map((c) => (c.id === contactId ? updated : c)),
      simulatedOrders: [orderRecord, ...crm.simulatedOrders],
      events: evCollected.events,
      eventSeq: evCollected.eventSeq,
      orderSeq: nextOrderSeq,
    },
    order: orderRecord,
  };
}

export function simulateOrderRefund(crm: CrmModuleState, orderId: string): CrmModuleState {
  const targetOrder = crm.simulatedOrders.find((o) => o.id === orderId);
  if (!targetOrder || targetOrder.status === 'rimborsato') return crm;

  const contact = crm.contacts.find((c) => c.id === targetOrder.contactId);
  if (!contact) return crm;

  const nextOrders = crm.simulatedOrders.map((o) =>
    o.id === orderId ? { ...o, status: 'rimborsato' as const } : o
  );

  const decAcquisti = Math.max(0, contact.numeroAcquisti - 1);
  const decClassic30 =
    targetOrder.category === 'Classic'
      ? Math.max(0, contact.acquistiClassic30Giorni - 1)
      : contact.acquistiClassic30Giorni;

  const nextStage: LifecycleStage =
    contact.lifecycleStage === 'Other'
      ? 'Other'
      : decAcquisti > 0
      ? 'Customer'
      : contact.codiceMetaPrezzoAttivato
      ? 'Sales Qualified Lead'
      : 'Lead';

  const restoredCredits =
    targetOrder.usedPassSessioneCredit && contact.creditiPassSessioneResidui !== null
      ? Math.min(PASS_SESSIONE_CREDITS, contact.creditiPassSessioneResidui + 1)
      : contact.creditiPassSessioneResidui;

  const nextPassStatus: PassSessioneStatus =
    targetOrder.usedPassSessioneCredit &&
    contact.statoPassSessione === 'Esaurito' &&
    (restoredCredits ?? 0) > 0
      ? 'Attivo'
      : contact.statoPassSessione;

  const updatedContact: CrmContact = {
    ...contact,
    numeroAcquisti: decAcquisti,
    acquistiClassic30Giorni: decClassic30,
    lifecycleStage: nextStage,
    codiceMetaPrezzoUsato: targetOrder.usedPromo && decAcquisti === 0 ? false : contact.codiceMetaPrezzoUsato,
    creditiPassSessioneResidui: restoredCredits,
    statoPassSessione: nextPassStatus,
  };

  const ev = addEvent(crm, {
    eventType: 'order_refunded',
    contactId: contact.id,
    contactLabel: `${contact.firstName} ${contact.lastName} (${contact.contactCode})`,
    detail: `Storno/Rimborso simulato su ${targetOrder.id} (${targetOrder.dishName}): escluso dai conteggi acquisti validi`,
    triggerProposed: 'Nota contabile demo & riallineamento conteggio ordini validi',
    automationStatus: 'simulato',
  });

  return {
    ...crm,
    contacts: crm.contacts.map((c) => (c.id === contact.id ? updatedContact : c)),
    simulatedOrders: nextOrders,
    events: ev.events,
    eventSeq: ev.eventSeq,
  };
}

export function simulateContactPassSessionePurchase(
  crm: CrmModuleState,
  contactId: string
): CrmModuleState {
  const target = crm.contacts.find((c) => c.id === contactId);
  if (!target) return crm;
  if (target.statoPassSessione === 'Attivo' && (target.creditiPassSessioneResidui ?? 0) > 0) {
    return crm;
  }

  const expiryIso = addDaysIso(crm.demoDate, PASS_SESSIONE_VALIDITY_DAYS);
  const firstPurchaseIso = target.dataAcquistoPassSessione ?? crm.demoDate;
  const nextCount = (target.numeroPassSessioneAcquistati ?? 0) + 1;
  const daysSinceFirst = diffDaysIso(firstPurchaseIso, crm.demoDate);
  const isRepurchaseWithin60d =
    target.riacquistoPassEntro60Giorni ||
    (nextCount >= 2 && daysSinceFirst !== null && daysSinceFirst <= 60);

  const updated: CrmContact = {
    ...target,
    appAttivata: true,
    statoPassSessione: 'Attivo',
    creditiPassSessioneResidui: PASS_SESSIONE_CREDITS,
    dataAcquistoPassSessione: firstPurchaseIso,
    dataUltimoAcquistoPassSessione: crm.demoDate,
    dataScadenzaPassSessione: expiryIso,
    numeroPassSessioneAcquistati: nextCount,
    riacquistoPassEntro60Giorni: isRepurchaseWithin60d,
  };

  const ev = addEvent(crm, {
    eventType: 'pass_sessione_purchased',
    contactId: target.id,
    contactLabel: `${target.firstName} ${target.lastName} (${target.contactCode})`,
    detail: `Pass Sessione #${nextCount} acquistato a 29,90 € (5 crediti Classic, 5,98 €/pasto, scadenza ${formatItalianDate(
      expiryIso
    )}, nessun rinnovo automatico; prenotazione prioritaria 30 min; Trend a 8,90 €)`,
    triggerProposed:
      nextCount >= 2
        ? 'Trigger 7 — Riacquisto Pass Sessione registrato + conferma benefici'
        : 'Trigger 7 — Conferma acquisto Pass Sessione + benefici 30 min & Trend 48h',
    automationStatus: 'simulato',
  });

  return {
    ...crm,
    contacts: crm.contacts.map((c) => (c.id === contactId ? updated : c)),
    events: ev.events,
    eventSeq: ev.eventSeq,
  };
}

export function simulateContactPassSessioneExpired(
  crm: CrmModuleState,
  contactId: string
): CrmModuleState {
  const target = crm.contacts.find((c) => c.id === contactId);
  if (!target || target.statoPassSessione !== 'Attivo') return crm;

  const remaining = target.creditiPassSessioneResidui ?? 0;
  const updated: CrmContact = {
    ...target,
    statoPassSessione: 'Scaduto',
  };

  const ev = addEvent(crm, {
    eventType: 'pass_sessione_expired',
    contactId: target.id,
    contactLabel: `${target.firstName} ${target.lastName} (${target.contactCode})`,
    detail: `Pass Sessione scaduto dopo 30 giorni (${remaining} crediti non utilizzati) per ${target.contactCode}`,
    triggerProposed: 'Trigger 7 — Post-scadenza Pass Sessione: proposta nuovo carnet 29,90 € (nessun rinnovo automatico)',
    automationStatus: 'simulato',
  });

  return {
    ...crm,
    contacts: crm.contacts.map((c) => (c.id === contactId ? updated : c)),
    events: ev.events,
    eventSeq: ev.eventSeq,
  };
}

export function moveB2BDeal(
  crm: CrmModuleState,
  dealId: string,
  targetStage: DealStage,
  note = ''
): CrmModuleState {
  const deal = crm.deals.find((d) => d.id === dealId);
  if (!deal || deal.stage === targetStage) return crm;

  const meta = DEAL_STAGES.find((s) => s.stage === targetStage);
  const nextProb = meta?.probability ?? deal.probability;

  const updatedDeal: B2BDeal = {
    ...deal,
    stage: targetStage,
    probability: nextProb,
    updatedAt: crm.demoDate,
  };

  const logEntry: DealAuditLog = {
    id: `dlog-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    dealId: deal.id,
    dealTitle: deal.title,
    fromStage: deal.stage,
    toStage: targetStage,
    note: note.trim() || `Spostato da ${deal.stage} a ${targetStage} (${nextProb}%)`,
    timestamp: new Date().toISOString(),
  };

  return {
    ...crm,
    deals: crm.deals.map((d) => (d.id === dealId ? updatedDeal : d)),
    dealLogs: [logEntry, ...crm.dealLogs],
  };
}

export function openSupportTicket(
  crm: CrmModuleState,
  input: {
    subject: string;
    description: string;
    campus: string;
    contactId: string;
    category: SupportTicket['category'];
  }
): CrmModuleState {
  const contact = crm.contacts.find((c) => c.id === input.contactId);
  const contactLabel = contact
    ? `${contact.firstName} ${contact.lastName} (${contact.contactCode})`
    : 'STUDENTE-DEMO';
  const nextNum = crm.tickets.length + 1;
  const ticket: SupportTicket = {
    id: `TCK-${String(nextNum).padStart(3, '0')}`,
    subject: input.subject.trim(),
    description: input.description.trim(),
    campus: input.campus,
    contactId: input.contactId,
    contactLabel,
    category: input.category,
    status: 'Aperto',
    createdAt: new Date().toISOString(),
  };

  const ev = addEvent(crm, {
    eventType: 'ticket_opened',
    contactId: input.contactId,
    contactLabel,
    detail: `${ticket.id} aperto (${ticket.category}): ${ticket.subject}`,
    triggerProposed: 'Trigger 4 — Assistenza & garanzia erogazione (nessuna integrazione n8n reale)',
    automationStatus: 'simulato',
  });

  return {
    ...crm,
    tickets: [ticket, ...crm.tickets],
    events: ev.events,
    eventSeq: ev.eventSeq,
  };
}

export function resolveSupportTicket(
  crm: CrmModuleState,
  ticketId: string,
  resolutionNote: string
): CrmModuleState {
  const ticket = crm.tickets.find((t) => t.id === ticketId);
  if (!ticket || ticket.status === 'Risolto') return crm;

  const updatedTicket: SupportTicket = {
    ...ticket,
    status: 'Risolto',
    resolvedAt: new Date().toISOString(),
    resolutionNote: resolutionNote.trim() || 'Risoluzione dimostrativa confermata',
  };

  const ev = addEvent(crm, {
    eventType: 'ticket_resolved',
    contactId: ticket.contactId,
    contactLabel: ticket.contactLabel,
    detail: `${ticket.id} risolto: ${updatedTicket.resolutionNote}`,
    triggerProposed: 'Trigger 4 — Chiusura ticket & feedback qualità post-assistenza',
    automationStatus: 'simulato',
  });

  return {
    ...crm,
    tickets: crm.tickets.map((t) => (t.id === ticketId ? updatedTicket : t)),
    events: ev.events,
    eventSeq: ev.eventSeq,
  };
}

export function escapeCsvCell(val: unknown): string {
  const str = String(val ?? '');
  const sanitized = /^[=+\-@]/.test(str) ? `'${str}` : str;
  return `"${sanitized.replaceAll('"', '""')}"`;
}

export function buildContactsCsv(contacts: CrmContact[]): string {
  const headers = [
    'ID Contatto (Key)',
    'Codice',
    'Nome',
    'Cognome',
    'Ateneo',
    'Fascia Eta',
    'Tipo di frequentazione',
    'Canale',
    'Lifecycle',
    'Segmento',
    'Prima Fila',
    'App Attivata',
    'Codice Attivato',
    'Codice Riscattato',
    'Prenotazione Attiva',
    'Acquisti Totali',
    'Classic 30gg',
    'Pass Sessione',
    'Crediti Pass Residui',
    'Acquisto Pass Sessione',
    'Scadenza Pass Sessione',
    'Pass Acquistati',
    'Riacquisto Pass 60gg',
    'Primo Acquisto',
    'Secondo Acquisto',
    'Ultimo Acquisto',
    'Data Snapshot/Creazione',
    'Record Demo',
  ];

  const rows = contacts.map((c) => {
    const cls = classifyContact(c);
    const segLabel = cls.isActivePassHolder
      ? 'Titolare Pass attivo'
      : cls.segment;
    return [
      c.email,
      c.contactCode,
      c.firstName,
      c.lastName,
      c.ateneo,
      c.fasciaEta,
      c.tipoDiFrequentazione,
      c.canaleDiProvenienza,
      c.lifecycleStage,
      segLabel,
      c.iscrittoPrimaFila,
      c.appAttivata,
      c.codiceMetaPrezzoAttivato,
      c.codiceMetaPrezzoUsato,
      c.prenotazioneAttiva,
      c.numeroAcquisti,
      c.acquistiClassic30Giorni,
      c.statoPassSessione,
      c.creditiPassSessioneResidui ?? '',
      formatItalianDate(c.dataAcquistoPassSessione),
      formatItalianDate(c.dataScadenzaPassSessione),
      c.numeroPassSessioneAcquistati,
      c.riacquistoPassEntro60Giorni,
      formatItalianDate(c.dataPrimoAcquisto),
      formatItalianDate(c.dataSecondoAcquisto),
      formatItalianDate(c.dataUltimoAcquisto),
      formatItalianDate(c.snapshotDate),
      c.recordDemo,
    ];
  });

  return [headers, ...rows].map((row) => row.map(escapeCsvCell).join(';')).join('\n');
}

export function buildCrmSimEventsCsv(events: CrmSimEvent[]): string {
  const headers = ['Timestamp', 'Data Demo', 'ID Evento', 'Tipo', 'Contatto', 'Dettaglio', 'Trigger', 'Stato'];
  const rows = events.map((e) => [
    e.timestamp,
    formatItalianDate(e.demoDate),
    e.id,
    e.eventType,
    e.contactLabel,
    e.detail,
    e.triggerProposed,
    e.automationStatus,
  ]);
  return [headers, ...rows].map((row) => row.map(escapeCsvCell).join(';')).join('\n');
}
