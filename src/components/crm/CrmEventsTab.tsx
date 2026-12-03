import { FormEvent, useMemo, useState } from 'react';
import {
  Activity,
  Calendar,
  CheckCircle2,
  CreditCard,
  Flame,
  RotateCcw,
  Sparkles,
  Tag,
  Ticket,
  Undo2,
  UserPlus,
} from 'lucide-react';
import { ALL_DISHES } from '../../data/menuData.ts';
import {
  AGE_BRACKETS,
  ATTENDANCE_TYPES,
  AgeBracket,
  AttendanceType,
  CrmModuleState,
  classifyContact,
  computeSimulatedDishPrice,
  formatItalianDate,
  getContactReservationMinutes,
  isWithinLaunchPromoWindow,
  readUtmFromSearch,
} from '../../lib/crmModel.ts';

interface CrmEventsTabProps {
  crm: CrmModuleState;
  selectedContactId: string;
  onSelectContactId: (id: string) => void;
  onChangeDemoDate: (isoDate: string) => void;
  onSimulateSignup: (input: {
    firstName: string;
    lastName: string;
    email: string;
    ateneo: string;
    fasciaEta: AgeBracket;
    tipoDiFrequentazione: AttendanceType;
    canaleDiProvenienza: string;
    utmSource: string;
    utmMedium: string;
    utmCampaign: string;
    consentPromo: boolean;
    consentService: boolean;
  }) => { error?: string; deduplicated?: boolean };
  onSimulateContentViewed: (contactId: string, label: string) => void;
  onSimulateAppActivated: (contactId: string) => void;
  onSimulatePromoActivated: (contactId: string) => void;
  onSimulateReserve: (contactId: string, dish: { id: string; name: string; isTrend: boolean }) => string | undefined;
  onSimulateExpireReservation: (contactId: string) => void;
  onSimulateOrderPaid: (contactId: string, dish: { id: string; name: string; isTrend: boolean }) => void;
  onSimulateRefundOrder: (orderId: string) => void;
  onSimulatePurchasePass: (contactId: string) => void;
  onSimulateExpirePass: (contactId: string) => void;
}

const DEFAULT_EXAMPLE_FORM: {
  firstName: string;
  lastName: string;
  email: string;
  ateneo: string;
  fasciaEta: AgeBracket;
  tipoDiFrequentazione: AttendanceType;
  canaleDiProvenienza: string;
  consentPromo: boolean;
  consentService: boolean;
} = {
  firstName: 'Elena',
  lastName: 'Neri',
  email: 'elena.neri@example.invalid',
  ateneo: 'Politecnico - Leonardo',
  fasciaEta: '25-34',
  tipoDiFrequentazione: 'Bootcamp',
  canaleDiProvenienza: 'TikTok Ads',
  consentPromo: true,
  consentService: true,
};

export function CrmEventsTab({
  crm,
  selectedContactId,
  onSelectContactId,
  onChangeDemoDate,
  onSimulateSignup,
  onSimulateContentViewed,
  onSimulateAppActivated,
  onSimulatePromoActivated,
  onSimulateReserve,
  onSimulateExpireReservation,
  onSimulateOrderPaid,
  onSimulateRefundOrder,
  onSimulatePurchasePass,
  onSimulateExpirePass,
}: CrmEventsTabProps) {
  const initialUtm = useMemo(
    () => readUtmFromSearch(typeof window !== 'undefined' ? window.location.search : ''),
    [],
  );

  const [form, setForm] = useState(DEFAULT_EXAMPLE_FORM);
  const [utmSource, setUtmSource] = useState(initialUtm.utmSource);
  const [utmMedium, setUtmMedium] = useState(initialUtm.utmMedium);
  const [utmCampaign, setUtmCampaign] = useState(initialUtm.utmCampaign);
  const [formFeedback, setFormFeedback] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [selectedDishId, setSelectedDishId] = useState<string>('burger');

  const selectableContacts = useMemo(
    () => crm.contacts.filter((c) => !classifyContact(c).isInternal),
    [crm.contacts],
  );

  const activeContact =
    selectableContacts.find((c) => c.id === selectedContactId) ?? selectableContacts[0] ?? null;

  const selectedDish = ALL_DISHES.find((d) => d.id === selectedDishId) ?? ALL_DISHES[0];

  const livePricing = activeContact
    ? computeSimulatedDishPrice(activeContact, Boolean(selectedDish.isTrend), crm.demoDate)
    : null;
  const activeReservationMins = activeContact ? getContactReservationMinutes(activeContact) : 15;

  const isValidDemoEmail = (raw: string) => {
    const email = raw.trim().toLowerCase();
    return (
      email.includes('@') &&
      (email.endsWith('@example.invalid') ||
        email.endsWith('.invalid') ||
        email.endsWith('@esempio.it'))
    );
  };

  const handleSubmitPrimaFila = (e: FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setFormFeedback('Inserisci nome e cognome fittizi.');
      return;
    }
    if (!isValidDemoEmail(form.email)) {
      setFormFeedback(
        'Non inserire email reali: usa un indirizzo fittizio che termini in @example.invalid o @esempio.it.',
      );
      return;
    }

    const res = onSimulateSignup({
      ...form,
      utmSource,
      utmMedium,
      utmCampaign,
    });
    if (res.error) {
      setFormFeedback(res.error);
      return;
    }
    setFormFeedback(
      res.deduplicated
        ? 'Contatto già presente (chiave email deduplicata, nessun duplicato creato).'
        : `Iscrizione simulata registrata per ${form.firstName} ${form.lastName} alla data demo ${formatItalianDate(
            crm.demoDate,
          )}.`,
    );
  };

  const handleLoadExample = () => {
    setForm({
      ...DEFAULT_EXAMPLE_FORM,
      email: `elena.neri@example.invalid`,
    });
    setUtmSource('tiktok_ads');
    setUtmMedium('paid_social');
    setUtmCampaign('prima_fila_marzo2027');
    setFormFeedback('Esempio fittizio precompilato caricato.');
  };

  const handleResetForm = () => {
    setForm({
      firstName: '',
      lastName: '',
      email: 'nuovo.contatto@example.invalid',
      ateneo: 'Politecnico - Leonardo',
      fasciaEta: '18-24',
      tipoDiFrequentazione: 'Laurea',
      canaleDiProvenienza: 'QR locandina',
      consentPromo: false,
      consentService: true,
    });
    setFormFeedback(null);
  };

  const inPromoWindow = isWithinLaunchPromoWindow(crm.demoDate);

  return (
    <div className="space-y-6">
      {/* Demo Date Selector (never uses real wall clock for promo) */}
      <div className="bg-[#221139] text-[#FFF3D6] rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-2 border-[#221139]">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#C1FF72]">
            <Calendar className="w-4 h-4" />
            <span>Selettore Data Demo (indipendente dall&apos;orologio reale)</span>
          </div>
          <p className="text-xs sm:text-sm text-[#FFF3D6]/85">
            Lo snapshot CSV è al <strong>31/03/2027</strong>. La promo Prima Fila (-50% → 3,45 € solo
            Classic) è attiva esclusivamente nello scenario lancio <strong>01–07/03/2027</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {[
            { iso: '2027-03-03', label: '03/03 Lancio (3,45 €)' },
            { iso: '2027-03-10', label: '10/03 Post-lancio (6,90 €)' },
            { iso: '2027-03-31', label: '31/03 Snapshot' },
          ].map((preset) => (
            <button
              key={preset.iso}
              type="button"
              onClick={() => onChangeDemoDate(preset.iso)}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                crm.demoDate === preset.iso
                  ? 'bg-[#C1FF72] text-[#221139]'
                  : 'bg-white/10 text-[#FFF3D6] hover:bg-white/20'
              }`}
            >
              {preset.label}
            </button>
          ))}
          <input
            type="date"
            aria-label="Data simulazione demo"
            value={crm.demoDate}
            onChange={(e) => e.target.value && onChangeDemoDate(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg bg-[#FFFAF0] text-[#221139] text-xs font-bold"
          />
        </div>
      </div>

      {/* Main Grid: Form Prima Fila + Contact Journey Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Prima Fila Simulator */}
        <form
          onSubmit={handleSubmitPrimaFila}
          className="lg:col-span-5 bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-5 space-y-4"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-block bg-[#C1FF72] text-[#221139] text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded">
                Solo dati fittizi · @example.invalid
              </span>
              <h3 className="text-lg font-black text-[#221139] mt-1 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#8C52FF]" />
                <span>Simula Form Prima Fila</span>
              </h3>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={handleLoadExample}
                className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#F2E8FF] text-[#221139] cursor-pointer"
              >
                Esempio
              </button>
              <button
                type="button"
                onClick={handleResetForm}
                className="text-[11px] font-bold px-2.5 py-1 rounded-lg border border-[#E4D8C1] bg-white text-[#5F4E70] cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="simFirstName" className="block text-xs font-bold text-[#221139] mb-1">
                Nome fittizio
              </label>
              <input
                id="simFirstName"
                type="text"
                value={form.firstName}
                onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E4D8C1] text-sm text-[#221139]"
              />
            </div>
            <div>
              <label htmlFor="simLastName" className="block text-xs font-bold text-[#221139] mb-1">
                Cognome fittizio
              </label>
              <input
                id="simLastName"
                type="text"
                value={form.lastName}
                onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E4D8C1] text-sm text-[#221139]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="simEmail" className="block text-xs font-bold text-[#221139] mb-1">
              Email demo precompilata (@example.invalid)
            </label>
            <input
              id="simEmail"
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-white border border-[#E4D8C1] text-sm text-[#221139]"
            />
            <p className="text-[11px] text-[#5F4E70] mt-1">
              Nessun invio email o raccolta dati personali reali.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="simAteneo" className="block text-xs font-bold text-[#221139] mb-1">
                Ateneo
              </label>
              <select
                id="simAteneo"
                value={form.ateneo}
                onChange={(e) => setForm((f) => ({ ...f, ateneo: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E4D8C1] text-xs font-bold text-[#221139]"
              >
                <option value="Politecnico - Leonardo">Politecnico - Leonardo</option>
                <option value="Universita di Milano-Bicocca">Universita di Milano-Bicocca</option>
                <option value="Bocconi">Bocconi (fuori pilota)</option>
                <option value="Cattolica">Cattolica (fuori pilota)</option>
                <option value="IULM">IULM (fuori pilota)</option>
                <option value="Statale">Statale (fuori pilota)</option>
              </select>
            </div>
            <div>
              <label htmlFor="simAge" className="block text-xs font-bold text-[#221139] mb-1">
                Fascia d&apos;età
              </label>
              <select
                id="simAge"
                value={form.fasciaEta}
                onChange={(e) => setForm((f) => ({ ...f, fasciaEta: e.target.value as AgeBracket }))}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E4D8C1] text-xs font-bold text-[#221139]"
              >
                {AGE_BRACKETS.map((age) => (
                  <option key={age} value={age}>
                    {age}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="simAttendance" className="block text-xs font-bold text-[#221139] mb-1">
                Tipo di frequentazione
              </label>
              <select
                id="simAttendance"
                value={form.tipoDiFrequentazione}
                onChange={(e) =>
                  setForm((f) => ({ ...f, tipoDiFrequentazione: e.target.value as AttendanceType }))
                }
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E4D8C1] text-xs font-bold text-[#221139]"
              >
                {ATTENDANCE_TYPES.map((att) => (
                  <option key={att} value={att}>
                    {att}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="simChannel" className="block text-xs font-bold text-[#221139] mb-1">
              Canale / Origine
            </label>
            <select
              id="simChannel"
              value={form.canaleDiProvenienza}
              onChange={(e) => setForm((f) => ({ ...f, canaleDiProvenienza: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl bg-white border border-[#E4D8C1] text-xs font-bold text-[#221139]"
            >
              <option value="TikTok Ads">TikTok Ads</option>
              <option value="Instagram Ads">Instagram Ads</option>
              <option value="QR locandina">QR locandina</option>
              <option value="Ambassador">Ambassador</option>
              <option value="Porta un amico">Porta un amico</option>
              <option value="Organico social">Organico social</option>
            </select>
          </div>

          {/* UTM Context */}
          <div className="bg-white border border-[#E4D8C1] rounded-xl p-3 space-y-2 text-xs">
            <div className="font-extrabold text-[#221139]">
              Parametri UTM ({initialUtm.originNote})
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <span className="text-[10px] text-[#5F4E70] block">utm_source</span>
                <input
                  type="text"
                  aria-label="utm_source"
                  value={utmSource}
                  onChange={(e) => setUtmSource(e.target.value)}
                  className="w-full px-2 py-1 rounded border border-[#E4D8C1] text-[11px] font-bold text-[#221139]"
                />
              </div>
              <div>
                <span className="text-[10px] text-[#5F4E70] block">utm_medium</span>
                <input
                  type="text"
                  aria-label="utm_medium"
                  value={utmMedium}
                  onChange={(e) => setUtmMedium(e.target.value)}
                  className="w-full px-2 py-1 rounded border border-[#E4D8C1] text-[11px] font-bold text-[#221139]"
                />
              </div>
              <div>
                <span className="text-[10px] text-[#5F4E70] block">utm_campaign</span>
                <input
                  type="text"
                  aria-label="utm_campaign"
                  value={utmCampaign}
                  onChange={(e) => setUtmCampaign(e.target.value)}
                  className="w-full px-2 py-1 rounded border border-[#E4D8C1] text-[11px] font-bold text-[#221139]"
                />
              </div>
            </div>
          </div>

          {/* Separate Consents Mockup */}
          <div className="space-y-1.5 text-xs">
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.consentService}
                onChange={(e) => setForm((f) => ({ ...f, consentService: e.target.checked }))}
                className="mt-0.5 accent-[#8C52FF]"
              />
              <span className="text-[#221139]">
                <strong>Consenso servizio (mockup):</strong> gestione prenotazioni (15m / 30m Pass Sessione) e ritiro
              </span>
            </label>
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.consentPromo}
                onChange={(e) => setForm((f) => ({ ...f, consentPromo: e.target.checked }))}
                className="mt-0.5 accent-[#8C52FF]"
              />
              <span className="text-[#221139]">
                <strong>Consenso promo Prima Fila (mockup):</strong> invio simulato codice -50%
              </span>
            </label>
          </div>

          <button
            type="submit"
            data-testid="btn-simulate-signup"
            className="w-full bg-[#FF751F] text-[#221139] font-extrabold text-sm px-4 py-3 rounded-xl shadow-[0_3px_0_#C04A07] hover:brightness-105 cursor-pointer"
          >
            Simula iscrizione
          </button>

          {formFeedback && (
            <div className="bg-[#F2E8FF] border border-[#8C52FF] text-[#221139] text-xs font-bold rounded-xl p-3">
              {formFeedback}
            </div>
          )}
        </form>

        {/* Contact Lifecycle & Purchase Event Simulator */}
        <div className="lg:col-span-7 bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-black text-[#221139] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#FF751F]" />
                <span>Simulatore Eventi &amp; Conversione Contatto</span>
              </h3>
              <p className="text-xs text-[#5F4E70]">
                Simula attivazione app, promo -50%, prenotazione (15m standard / 30m Pass Sessione), pagamento,
                riacquisto e carnet Pass Sessione.
              </p>
            </div>
          </div>

          {/* Contact Selector */}
          <div className="bg-white border border-[#E4D8C1] rounded-xl p-3.5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label htmlFor="simContactSelect" className="text-xs font-extrabold text-[#221139]">
                Contatto selezionato (esclusi utenti interni):
              </label>
              <select
                id="simContactSelect"
                value={activeContact?.id ?? ''}
                onChange={(e) => onSelectContactId(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#FFF3D6] border border-[#E4D8C1] text-xs font-bold text-[#221139]"
              >
                {selectableContacts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.contactCode} — {c.firstName} {c.lastName} ({c.ateneo} · {c.lifecycleStage})
                  </option>
                ))}
              </select>
            </div>

            {activeContact && (
              <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                <span className="bg-[#221139] text-[#FFF3D6] px-2.5 py-1 rounded-lg">
                  Lifecycle: {activeContact.lifecycleStage}
                </span>
                <span className="bg-[#8C52FF] text-[#FFF3D6] px-2.5 py-1 rounded-lg">
                  Segmento: {classifyContact(activeContact).segment}
                </span>
                <span className="bg-[#FFF3D6] border border-[#E4D8C1] text-[#221139] px-2.5 py-1 rounded-lg tabular-nums">
                  Ordini: {activeContact.numeroAcquisti}
                </span>
                <span className="bg-[#FFF3D6] border border-[#E4D8C1] text-[#221139] px-2.5 py-1 rounded-lg">
                  Codice: {activeContact.codiceMetaPrezzoAttivato ? 'Attivato' : 'Non attivato'} /{' '}
                  {activeContact.codiceMetaPrezzoUsato ? 'Riscattato' : 'Non riscattato'}
                </span>
                <span className="bg-[#C1FF72] text-[#221139] px-2.5 py-1 rounded-lg">
                  Pass Sessione: {activeContact.statoPassSessione}
                  {activeContact.statoPassSessione === 'Attivo' && activeContact.creditiPassSessioneResidui !== null
                    ? ` (${activeContact.creditiPassSessioneResidui}/5)`
                    : ''}
                </span>
              </div>
            )}
          </div>

          {activeContact && (
            <>
              {/* Step 1: Pre-purchase engagement */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onSimulateContentViewed(activeContact.id, 'Menu Classic');
                    setActionFeedback('Registrato evento content_viewed (Menu Classic).');
                  }}
                  className="px-3 py-2.5 rounded-xl bg-white border border-[#E4D8C1] hover:border-[#8C52FF] text-xs font-extrabold text-[#221139] cursor-pointer"
                >
                  1. Vedi contenuto (MQL)
                </button>

                <button
                  type="button"
                  data-testid="btn-sim-app-activated"
                  onClick={() => {
                    onSimulateAppActivated(activeContact.id);
                    setActionFeedback('Registrato evento app_activated.');
                  }}
                  className="px-3 py-2.5 rounded-xl bg-white border border-[#E4D8C1] hover:border-[#8C52FF] text-xs font-extrabold text-[#221139] cursor-pointer"
                >
                  2. Attiva App (app_activated)
                </button>

                <button
                  type="button"
                  data-testid="btn-sim-promo-activated"
                  onClick={() => {
                    onSimulatePromoActivated(activeContact.id);
                    setActionFeedback(
                      'Registrato promo_activated: contatto promosso a SQL (codice attivato, NON ancora riscattato).',
                    );
                  }}
                  className="px-3 py-2.5 rounded-xl bg-[#8C52FF] text-[#FFF3D6] text-xs font-extrabold cursor-pointer hover:brightness-110"
                >
                  3. Attiva promo 3,45 € (SQL)
                </button>
              </div>

              {/* Step 2: Dish Selection + Reserve 15m + Immediate Payment */}
              <div className="bg-white border border-[#E4D8C1] rounded-xl p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label htmlFor="simDishSelect" className="text-xs font-extrabold text-[#221139]">
                    Seleziona piatto da simulare:
                  </label>
                  <select
                    id="simDishSelect"
                    value={selectedDishId}
                    onChange={(e) => setSelectedDishId(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-[#FFF3D6] border border-[#E4D8C1] text-xs font-bold text-[#221139]"
                  >
                    {ALL_DISHES.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.isTrend ? `[Trend 8,90 €] ${d.name}` : `[Classic 6,90 €] ${d.name}`}
                      </option>
                    ))}
                  </select>
                </div>

                {livePricing && (
                  <div className="text-xs bg-[#F2E8FF] border border-[#D5B9FF] rounded-lg px-3 py-2 text-[#221139] flex flex-wrap items-center justify-between gap-2">
                    <span>
                      Prezzo calcolato al <strong>{formatItalianDate(crm.demoDate)}</strong>:{' '}
                      <strong>
                        {livePricing.usedCredit
                          ? '1 credito Pass Sessione'
                          : `${livePricing.price.toFixed(2).replace('.', ',')} €`}
                      </strong>{' '}
                      ({livePricing.promoNote})
                    </span>
                    <span
                      className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                        inPromoWindow ? 'bg-[#C1FF72] text-[#221139]' : 'bg-white text-[#5F4E70]'
                      }`}
                    >
                      {inPromoWindow ? 'Finestra lancio 1-7/03 attiva' : 'Fuori finestra lancio'}
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    data-testid="btn-sim-reserve"
                    disabled={activeContact.prenotazioneAttiva}
                    onClick={() => {
                      const err = onSimulateReserve(activeContact.id, {
                        id: selectedDish.id,
                        name: selectedDish.name,
                        isTrend: Boolean(selectedDish.isTrend),
                      });
                      setActionFeedback(
                        err ??
                          `Prenotazione ${activeReservationMins} min creata per ${selectedDish.name} (ritiro al distributore + riscaldamento nei 5 microonde).`,
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#221139] text-[#FFF3D6] font-extrabold text-xs disabled:opacity-50 cursor-pointer"
                  >
                    <Tag className="w-3.5 h-3.5 text-[#C1FF72]" />
                    <span>4. Prenota {activeReservationMins} min (meal_reserved)</span>
                  </button>

                  {activeContact.prenotazioneAttiva && (
                    <button
                      type="button"
                      onClick={() => {
                        onSimulateExpireReservation(activeContact.id);
                        setActionFeedback(`Prenotazione ${activeReservationMins} min scaduta (reservation_expired).`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-red-300 bg-red-50 text-red-900 font-bold text-xs cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Simula scadenza {activeReservationMins}m</span>
                    </button>
                  )}

                  <button
                    type="button"
                    data-testid="btn-sim-pay-collect"
                    onClick={() => {
                      onSimulateOrderPaid(activeContact.id, {
                        id: selectedDish.id,
                        name: selectedDish.name,
                        isTrend: Boolean(selectedDish.isTrend),
                      });
                      setActionFeedback(
                        `Pagamento e ritiro immediato registrati per ${activeContact.firstName} ${activeContact.lastName}.`,
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FF751F] text-[#221139] font-extrabold text-xs shadow-[0_2px_0_#C04A07] cursor-pointer"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>5. Paga e ritira subito (order_paid + collected)</span>
                  </button>
                </div>

                {/* Pass Sessione simulation controls */}
                <div className="pt-2 border-t border-[#E4D8C1] flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-[#5F4E70]">
                    Carnet prepagato: Pass Sessione 29,90 € (5 Classic = 5,98 €/pasto · 30 gg · no rinnovo automatico · Trend 8,90 €)
                  </span>
                  <div className="flex gap-2">
                    {activeContact.statoPassSessione !== 'Attivo' ? (
                      <button
                        type="button"
                        onClick={() => {
                          onSimulatePurchasePass(activeContact.id);
                          setActionFeedback(
                            'Pass Sessione acquistato: 5 crediti Classic, 30 giorni, nessun rinnovo automatico e 30 min prioritari.',
                          );
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#C1FF72] text-[#221139] text-xs font-extrabold cursor-pointer"
                      >
                        <Ticket className="w-3.5 h-3.5" />
                        <span>
                          {activeContact.statoPassSessione === 'Esaurito' || activeContact.statoPassSessione === 'Scaduto'
                            ? 'Riacquista Pass Sessione (29,90 €)'
                            : 'Acquista Pass Sessione (29,90 €)'}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onSimulateExpirePass(activeContact.id);
                          setActionFeedback('Pass Sessione impostato su Scaduto (fine finestra 30 giorni).');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4D8C1] bg-white text-[#221139] text-xs font-bold cursor-pointer"
                      >
                        <span>Simula scadenza 30 gg</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {actionFeedback && (
            <div className="bg-[#C1FF72]/45 border border-[#6F9C38] text-[#221139] text-xs font-bold rounded-xl p-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{actionFeedback}</span>
            </div>
          )}
        </div>
      </div>

      {/* Simulated Orders & Refund/Void Handling */}
      <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-black text-[#221139] flex items-center gap-2">
              <Flame className="w-5 h-5 text-[#FF751F]" />
              <span>Ordini Simulati in Sessione &amp; Gestione Storno</span>
            </h3>
            <p className="text-xs text-[#5F4E70]">
              Gli ordini annullati o rimborsati non contano come acquisti validi. I 23 ordini storici dello snapshot CSV
              sono pre-aggregati; lo storno interattivo opera sugli ordini simulati in sessione.
            </p>
          </div>
          <span className="text-xs font-extrabold bg-white border border-[#E4D8C1] px-3 py-1 rounded-lg tabular-nums">
            {crm.simulatedOrders.length} ordini simulati
          </span>
        </div>

        {crm.simulatedOrders.length === 0 ? (
          <div className="text-xs text-[#5F4E70] bg-white border border-dashed border-[#E4D8C1] rounded-xl p-4 text-center">
            Nessun nuovo ordine simulato in questa sessione. Usa &quot;Paga e ritira subito&quot; sopra per testare
            primo acquisto, riacquisto o storno.
          </div>
        ) : (
          <div className="space-y-2">
            {crm.simulatedOrders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white border border-[#E4D8C1] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-extrabold text-[#221139]">
                    {ord.id} · {ord.contactName} — {ord.dishName} ({ord.category})
                  </div>
                  <div className="text-[#5F4E70]">
                    Data demo: <strong>{formatItalianDate(ord.demoDate)}</strong> · Importo:{' '}
                    <strong>
                      {ord.usedPassSessioneCredit
                        ? '1 credito Pass Sessione'
                        : `${ord.pricePaid.toFixed(2).replace('.', ',')} €`}
                    </strong>
                    {ord.usedPromo && ' · Promo Prima Fila -50%'}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`font-black px-2.5 py-1 rounded-lg ${
                      ord.status === 'pagato_e_ritirato'
                        ? 'bg-[#C1FF72] text-[#221139]'
                        : 'bg-red-100 text-red-900'
                    }`}
                  >
                    {ord.status === 'pagato_e_ritirato' ? 'Valido (pagato)' : 'Rimborsato (escluso)'}
                  </span>
                  {ord.status === 'pagato_e_ritirato' && (
                    <button
                      type="button"
                      onClick={() => onSimulateRefundOrder(ord.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-300 text-red-900 font-bold hover:bg-red-50 cursor-pointer"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      <span>Simula storno</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Live Unified Event Log */}
      <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#8C52FF]" />
            <h3 className="text-base sm:text-lg font-black text-[#221139]">
              Log Eventi CRM &amp; Trigger Proposti (Stato: simulato)
            </h3>
          </div>
          <span className="text-xs font-extrabold bg-[#FFF3D6] border border-[#E4D8C1] px-2.5 py-1 rounded-lg tabular-nums">
            {crm.events.length} eventi registrati
          </span>
        </div>

        {crm.events.length === 0 ? (
          <div className="text-xs text-[#5F4E70] bg-white border border-dashed border-[#E4D8C1] rounded-xl p-5 text-center">
            Nessun evento simulato finora. Avvia un&apos;iscrizione Prima Fila o un&apos;azione dal simulatore.
          </div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {crm.events.map((ev) => (
              <div
                key={ev.id}
                className="bg-white border border-[#E4D8C1] rounded-xl px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] bg-[#FFF3D6] px-1.5 py-0.5 rounded text-[#5F4E70]">
                      {ev.id}
                    </span>
                    <span className="font-extrabold text-[#221139]">{ev.eventType}</span>
                    <span className="text-[#5F4E70]">· {ev.contactLabel}</span>
                  </div>
                  <div className="text-[#221139]">{ev.detail}</div>
                  <div className="text-[11px] text-[#8C52FF] font-semibold">
                    Trigger proposto: {ev.triggerProposed}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] text-[#5F4E70] font-semibold">
                    Data demo: {formatItalianDate(ev.demoDate)}
                  </span>
                  <span className="bg-[#C1FF72] text-[#221139] font-black text-[10px] uppercase px-2 py-0.5 rounded">
                    {ev.automationStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
