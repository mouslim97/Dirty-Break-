import { CONTACTS_CSV_RAW } from '../data/contactsCsvRaw.ts';

export type LifecycleStage =
  | 'Lead'
  | 'Marketing Qualified Lead'
  | 'Sales Qualified Lead'
  | 'Customer'
  | 'Other';

export type BreakPassStatus = 'Non attivo' | 'Attivo' | 'Disdetto';

export type ContactSegment = 'Curious' | 'Hungry' | 'Loyal' | 'Nessuno';

export type DealStage =
  | 'Primo contatto'
  | 'Incontro'
  | 'Sopralluogo'
  | 'Proposta inviata'
  | 'Accordo firmato'
  | 'Non interessato';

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
}

export interface CrmContact {
  /** Email demo usata come chiave primaria stabile */
  id: string;
  email: string;
  contactCode: string;
  firstName: string;
  lastName: string;
  ateneo: string;
  tipoDiCorso: string;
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
  statoBreakPass: BreakPassStatus;
  pastiResidui: number | null;
  dataRinnovoBreakPass: string | null;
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
  usedBreakPassCredit: boolean;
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
  category: 'Erogazione distributore' | 'Pagamento / Promo' | 'Break Pass' | 'Altro';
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
    | 'break_pass_activated'
    | 'break_pass_cancelled'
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

export const STUDENT_COURSES = ['Triennale', 'Magistrale', 'Dottorato'] as const;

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
    criteria: 'Verifica tecnica presa elettrica, metratura, flussi studenti e connettività.',
  },
  {
    stage: 'Proposta inviata',
    probability: 60,
    criteria: 'Offerta economica e bozza convenzione Corner condivise con l’ateneo.',
  },
  {
    stage: 'Accordo firmato',
    probability: 100,
    criteria: 'Contratto sottoscritto e pianificazione installazione distributore intelligente.',
  },
  {
    stage: 'Non interessato',
    probability: 0,
    criteria: 'Trattativa chiusa o rinviata per assenza di spazi/autorizzazioni.',
  },
];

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

export function normalizeCampusName(value: string): string {
  const cleaned = value.trim();
  if (cleaned === 'Politecnico – Leonardo') return 'Politecnico - Leonardo';
  if (cleaned === 'Milano-Bicocca' || cleaned === 'Università di Milano-Bicocca') {
    return 'Universita di Milano-Bicocca';
  }
  return cleaned;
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

export function parseContactsCsv(csvText: string = CONTACTS_CSV_RAW): CrmContact[] {
  const normalized = csvText.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trim();
  const lines = normalized.split('\n').filter((line) => line.trim().length > 0);
  if (lines.length < 2) return [];

  const dataLines = lines.slice(1);
  return dataLines.map((line, idx) => {
    const cols = line.split(',').map((c) => c.trim());
    const email = (cols[2] ?? `demo${idx + 1}@example.invalid`).toLowerCase();
    const passStatusRaw = cols[18] ?? 'Non attivo';
    const statoBreakPass: BreakPassStatus =
      passStatusRaw === 'Attivo'
        ? 'Attivo'
        : passStatusRaw === 'Disdetto'
        ? 'Disdetto'
        : 'Non attivo';

    const stageRaw = cols[9] ?? 'Lead';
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
      tipoDiCorso: cols[4] ?? 'Personale o altro',
      canaleDiProvenienza: cols[5] ?? 'Organico social',
      codiceMetaPrezzoAttivato: parseCsvBool(cols[6]),
      numeroAcquisti: parseCsvInt(cols[7], 0),
      contenutiVisti: parseViewedContents(cols[8]),
      lifecycleStage,
      iscrittoPrimaFila: parseCsvBool(cols[10]),
      appAttivata: parseCsvBool(cols[11]),
      prenotazioneAttiva: parseCsvBool(cols[12]),
      codiceMetaPrezzoUsato: parseCsvBool(cols[13]),
      dataPrimoAcquisto: cols[14] ? cols[14] : null,
      dataSecondoAcquisto: cols[15] ? cols[15] : null,
      dataUltimoAcquisto: cols[16] ? cols[16] : null,
      acquistiClassic30Giorni: parseCsvInt(cols[17], 0),
      statoBreakPass,
      pastiResidui: parseCsvNullableInt(cols[19]),
      dataRinnovoBreakPass: cols[20] ? cols[20] : null,
      recordDemo: parseCsvBool(cols[21]),
      isSnapshotSeed: true,
      snapshotDate: SNAPSHOT_DATE_ISO,
      activeReservation: null,
    };
  });
}

export interface ContactClassification {
  isInternal: boolean;
  isPilotCampus: boolean;
  isStudentCourse: boolean;
  isFit: boolean;
  segment: ContactSegment;
}

export function classifyContact(contact: CrmContact): ContactClassification {
  const isInternal = contact.lifecycleStage === 'Other' || contact.ateneo === 'Altro';
  const normalizedAteneo = normalizeCampusName(contact.ateneo);
  const isPilotCampus = (PILOT_CAMPUSES as readonly string[]).includes(normalizedAteneo);
  const isStudentCourse = (STUDENT_COURSES as readonly string[]).includes(contact.tipoDiCorso);
  const isFit = !isInternal && isPilotCampus && isStudentCourse;

  if (!isFit) {
    return {
      isInternal,
      isPilotCampus,
      isStudentCourse,
      isFit: false,
      segment: 'Nessuno',
    };
  }

  // Loyal: FIT + Classic 30gg >= 5 + Break Pass non attivo o disdetto
  if (contact.acquistiClassic30Giorni >= 5 && contact.statoBreakPass !== 'Attivo') {
    return { isInternal, isPilotCampus, isStudentCourse, isFit: true, segment: 'Loyal' };
  }

  // Hungry: FIT + Prima Fila=true + 0 ordini + app attiva + (codice attivato OR prenotazione attiva)
  if (
    contact.iscrittoPrimaFila &&
    contact.numeroAcquisti === 0 &&
    contact.appAttivata &&
    (contact.codiceMetaPrezzoAttivato || contact.prenotazioneAttiva)
  ) {
    return { isInternal, isPilotCampus, isStudentCourse, isFit: true, segment: 'Hungry' };
  }

  // Curious: FIT + Prima Fila=true + 0 ordini + codice attivato=false + prenotazione attiva=false
  if (
    contact.iscrittoPrimaFila &&
    contact.numeroAcquisti === 0 &&
    !contact.codiceMetaPrezzoAttivato &&
    !contact.prenotazioneAttiva
  ) {
    return { isInternal, isPilotCampus, isStudentCourse, isFit: true, segment: 'Curious' };
  }

  return { isInternal, isPilotCampus, isStudentCourse, isFit: true, segment: 'Nessuno' };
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
    fitTotal: number;
  };
  primaFilaEligibleSignups: number;
  primaFilaCustomers: number;
  primaFilaActiveCodesCount: number;
  primaFilaRedeemedCodesCount: number;
  activeBreakPasses: number;
}

export function computeCrmSummary(contacts: CrmContact[]): CrmSummaryMetrics {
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
  let fitTotal = 0;
  let primaFilaEligibleSignups = 0;
  let primaFilaCustomers = 0;
  let primaFilaActiveCodesCount = 0;
  let primaFilaRedeemedCodesCount = 0;
  let activeBreakPasses = 0;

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

    totalValidOrders += Math.max(0, contact.numeroAcquisti);

    if (contact.iscrittoPrimaFila) {
      primaFilaEligibleSignups += 1;
      if (contact.lifecycleStage === 'Customer') primaFilaCustomers += 1;
    }
    if (contact.codiceMetaPrezzoAttivato) primaFilaActiveCodesCount += 1;
    if (contact.codiceMetaPrezzoUsato) primaFilaRedeemedCodesCount += 1;
    if (contact.statoBreakPass === 'Attivo') activeBreakPasses += 1;
  }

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
      fitTotal,
    },
    primaFilaEligibleSignups,
    primaFilaCustomers,
    primaFilaActiveCodesCount,
    primaFilaRedeemedCodesCount,
    activeBreakPasses,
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
      notes: 'Proposta tecnica con moduli caldo/freddo e grafica Dirty Break Corner.',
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
      subject: 'Sportello distributore non aperto dopo ritiro',
      description:
        'Esempio fittizio: segnalazione al Corner Bicocca U6 durante erogazione serale; verifica log sensore e rimborso/credito simulato.',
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
    schemaVersion: 2,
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
  tipoDiCorso: string;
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

  if (existing) {
    // Do not duplicate an existing lead/contact; safely update Prima Fila flag if not set
    const updated: CrmContact = {
      ...existing,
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
    tipoDiCorso: input.tipoDiCorso,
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
    statoBreakPass: 'Non attivo',
    pastiResidui: null,
    dataRinnovoBreakPass: null,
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
    detail: `Ateneo: ${newContact.ateneo} • Canale: ${newContact.canaleDiProvenienza} • UTM: ${newContact.utmSource}/${newContact.utmCampaign}`,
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
      promoNote: 'Trend del mese sempre a prezzo pieno (8,90 €)',
    };
  }

  if (contact.statoBreakPass === 'Attivo' && (contact.pastiResidui ?? 0) > 0) {
    return {
      price: 0,
      usedPromo: false,
      usedCredit: true,
      promoNote: '1 credito Break Pass scalato (valore equiv. 5,99 €)',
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

export function simulateContactMealReservation(
  crm: CrmModuleState,
  contactId: string,
  dish: { id: string; name: string; isTrend: boolean },
  nowMs: number = Date.now()
): { crm: CrmModuleState; error?: string } {
  const target = crm.contacts.find((c) => c.id === contactId);
  if (!target) return { crm, error: 'Contatto non trovato' };
  if (target.prenotazioneAttiva && target.activeReservation) {
    return { crm, error: 'Prenotazione di 15 minuti già attiva per questo contatto' };
  }
  if (dish.isTrend && target.statoBreakPass !== 'Attivo') {
    return { crm, error: 'Il piatto Trend richiede Break Pass attivo per l’accesso anticipato' };
  }

  const pricing = computeSimulatedDishPrice(target, dish.isTrend, crm.demoDate);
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
    expiresAtMs: nowMs + 15 * 60 * 1000,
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
    detail: `${dish.name} prenotato per 15 min (${pickupCode}) • ${pricing.promoNote}`,
    triggerProposed: 'Trigger 2 — Countdown 15 min & codice ritiro immediato (nessuna attesa 24h)',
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
    detail: `Prenotazione 15 min scaduta per ${dishLabel}; nessun ordine contato`,
    triggerProposed: 'Liberazione slot distributore + nudge recupero prenotazione',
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
          ? 'Credito Break Pass scalato'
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

  const nextPastiResidui =
    pricing.usedCredit && target.pastiResidui !== null
      ? Math.max(0, target.pastiResidui - 1)
      : target.pastiResidui;

  const updated: CrmContact = {
    ...target,
    appAttivata: true,
    prenotazioneAttiva: false,
    activeReservation: null,
    codiceMetaPrezzoUsato: target.codiceMetaPrezzoUsato || pricing.usedPromo,
    numeroAcquisti: newOrderCount,
    acquistiClassic30Giorni: nextClassic30gg,
    pastiResidui: nextPastiResidui,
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
    usedBreakPassCredit: pricing.usedCredit,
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

  const evCollected = addEvent(nextCrmMid, {
    eventType: 'order_collected',
    contactId: target.id,
    contactLabel: `${target.firstName} ${target.lastName} (${target.contactCode})`,
    detail: `Ritiro immediato confermato al Corner per ${effectiveDish.name} (${formatItalianDate(orderDate)})`,
    triggerProposed: 'Trigger 4 — Richiesta feedback post-ritiro & proposta Break Pass se 5+ Classic',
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

  const updatedContact: CrmContact = {
    ...contact,
    numeroAcquisti: decAcquisti,
    acquistiClassic30Giorni: decClassic30,
    lifecycleStage: nextStage,
    codiceMetaPrezzoUsato: targetOrder.usedPromo && decAcquisti === 0 ? false : contact.codiceMetaPrezzoUsato,
    pastiResidui:
      targetOrder.usedBreakPassCredit && contact.pastiResidui !== null
        ? Math.min(10, contact.pastiResidui + 1)
        : contact.pastiResidui,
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

export function simulateContactBreakPassActivation(
  crm: CrmModuleState,
  contactId: string
): CrmModuleState {
  const target = crm.contacts.find((c) => c.id === contactId);
  if (!target) return crm;

  // Compute +30 days renewal ISO from demoDate
  const baseDate = new Date(`${crm.demoDate}T12:00:00.000Z`);
  baseDate.setUTCDate(baseDate.getUTCDate() + 30);
  const renewalIso = baseDate.toISOString().slice(0, 10);

  const updated: CrmContact = {
    ...target,
    appAttivata: true,
    statoBreakPass: 'Attivo',
    pastiResidui: 10,
    dataRinnovoBreakPass: renewalIso,
  };

  const ev = addEvent(crm, {
    eventType: 'break_pass_activated',
    contactId: target.id,
    contactLabel: `${target.firstName} ${target.lastName} (${target.contactCode})`,
    detail: `Break Pass 59,90 €/mese attivato (10 pasti Classic; rinnovo ${formatItalianDate(renewalIso)}; Trend sempre 8,90 €)`,
    triggerProposed: 'Trigger 7 — Ciclo abbonamento + Early access Trend 48h',
    automationStatus: 'simulato',
  });

  return {
    ...crm,
    contacts: crm.contacts.map((c) => (c.id === contactId ? updated : c)),
    events: ev.events,
    eventSeq: ev.eventSeq,
  };
}

export function simulateContactBreakPassCancel(
  crm: CrmModuleState,
  contactId: string
): CrmModuleState {
  const target = crm.contacts.find((c) => c.id === contactId);
  if (!target || target.statoBreakPass !== 'Attivo') return crm;

  const updated: CrmContact = {
    ...target,
    statoBreakPass: 'Disdetto',
  };

  const ev = addEvent(crm, {
    eventType: 'break_pass_cancelled',
    contactId: target.id,
    contactLabel: `${target.firstName} ${target.lastName} (${target.contactCode})`,
    detail: `Break Pass impostato su Disdetto per ${target.contactCode}`,
    triggerProposed: 'Trigger win-back abbonamento (nessun invio reale)',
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

  // NOTE: Intentionally does NOT touch crm.contacts (B2C contacts remain isolated)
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
    'Corso',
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
    'Break Pass',
    'Pasti Residui',
    'Primo Acquisto',
    'Secondo Acquisto',
    'Ultimo Acquisto',
    'Data Snapshot/Creazione',
    'Record Demo',
  ];

  const rows = contacts.map((c) => {
    const cls = classifyContact(c);
    return [
      c.email,
      c.contactCode,
      c.firstName,
      c.lastName,
      c.ateneo,
      c.tipoDiCorso,
      c.canaleDiProvenienza,
      c.lifecycleStage,
      cls.segment,
      c.iscrittoPrimaFila,
      c.appAttivata,
      c.codiceMetaPrezzoAttivato,
      c.codiceMetaPrezzoUsato,
      c.prenotazioneAttiva,
      c.numeroAcquisti,
      c.acquistiClassic30Giorni,
      c.statoBreakPass,
      c.pastiResidui ?? '',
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
