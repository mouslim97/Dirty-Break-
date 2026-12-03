import { Eye, EyeOff, Filter, Search, ShieldAlert, UserCheck, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CrmContact,
  CrmSummaryMetrics,
  classifyContact,
  formatItalianDate,
} from '../../lib/crmModel.ts';

interface CrmContactsTabProps {
  contacts: CrmContact[];
  summary: CrmSummaryMetrics;
  onSelectForSimulation: (contactId: string) => void;
}

export function CrmContactsTab({
  contacts,
  summary,
  onSelectForSimulation,
}: CrmContactsTabProps) {
  const [search, setSearch] = useState('');
  const [campusFilter, setCampusFilter] = useState<string>('all');
  const [lifecycleFilter, setLifecycleFilter] = useState<string>('all');
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [segmentFilter, setSegmentFilter] = useState<string>('all');
  const [showEmails, setShowEmails] = useState<boolean>(false);
  const [selectedContactId, setSelectedContactId] = useState<string | null>(
    contacts[0]?.id ?? null,
  );

  const uniqueChannels = useMemo(
    () => Array.from(new Set(contacts.map((c) => c.canaleDiProvenienza))),
    [contacts],
  );

  const filteredContacts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contacts.filter((c) => {
      const cls = classifyContact(c);

      if (campusFilter === 'pilot' && !cls.isPilotCampus) return false;
      if (campusFilter === 'non_pilot' && cls.isPilotCampus) return false;
      if (
        campusFilter !== 'all' &&
        campusFilter !== 'pilot' &&
        campusFilter !== 'non_pilot' &&
        c.ateneo !== campusFilter
      ) {
        return false;
      }

      if (lifecycleFilter !== 'all' && c.lifecycleStage !== lifecycleFilter) return false;
      if (channelFilter !== 'all' && c.canaleDiProvenienza !== channelFilter) return false;

      if (segmentFilter === 'Curious' && cls.segment !== 'Curious') return false;
      if (segmentFilter === 'Hungry' && cls.segment !== 'Hungry') return false;
      if (segmentFilter === 'Loyal' && cls.segment !== 'Loyal') return false;
      if (segmentFilter === 'ActivePass' && !cls.isActivePassHolder) return false;
      if (segmentFilter === 'FIT' && !cls.isFit) return false;
      if (segmentFilter === 'OutOrInternal' && cls.isFit) return false;

      if (q) {
        const hay = `${c.firstName} ${c.lastName} ${c.contactCode} ${c.ateneo} ${c.canaleDiProvenienza} ${
          showEmails ? c.email : ''
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    contacts,
    search,
    campusFilter,
    lifecycleFilter,
    channelFilter,
    segmentFilter,
    showEmails,
  ]);

  const selectedContact =
    contacts.find((c) => c.id === selectedContactId) ?? filteredContacts[0] ?? null;

  return (
    <div className="space-y-6">
      {/* Segment Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <button
          type="button"
          onClick={() => setSegmentFilter((prev) => (prev === 'FIT' ? 'all' : 'FIT'))}
          className={`text-left rounded-2xl p-4 border-2 transition-colors cursor-pointer ${
            segmentFilter === 'FIT'
              ? 'bg-[#221139] text-[#FFF3D6] border-[#221139]'
              : 'bg-[#FFFAF0] text-[#221139] border-[#E4D8C1] hover:border-[#8C52FF]'
          }`}
        >
          <div className="text-[11px] font-black uppercase tracking-wider opacity-75">
            FIT Campus Pilota
          </div>
          <div className="font-display text-4xl mt-0.5 tabular-nums">{summary.segmentCounts.fitTotal}</div>
          <div className="text-[11px] mt-1 opacity-80">
            Polimi / Bicocca + 18–34 anni + Laurea / Bootcamp
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSegmentFilter((prev) => (prev === 'Curious' ? 'all' : 'Curious'))}
          className={`text-left rounded-2xl p-4 border-2 transition-colors cursor-pointer ${
            segmentFilter === 'Curious'
              ? 'bg-[#8C52FF] text-[#FFF3D6] border-[#221139]'
              : 'bg-[#FFFAF0] text-[#221139] border-[#E4D8C1] hover:border-[#8C52FF]'
          }`}
        >
          <div className="text-[11px] font-black uppercase tracking-wider opacity-75">
            Segmento Curious
          </div>
          <div className="font-display text-4xl mt-0.5 tabular-nums" data-testid="seg-curious-count">
            {summary.segmentCounts.curious}
          </div>
          <div className="text-[11px] mt-1 opacity-80">
            FIT + Prima Fila + 0 ordini + codice/riserva non attivi
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSegmentFilter((prev) => (prev === 'Hungry' ? 'all' : 'Hungry'))}
          className={`text-left rounded-2xl p-4 border-2 transition-colors cursor-pointer ${
            segmentFilter === 'Hungry'
              ? 'bg-[#FF751F] text-[#221139] border-[#221139]'
              : 'bg-[#FFFAF0] text-[#221139] border-[#E4D8C1] hover:border-[#FF751F]'
          }`}
        >
          <div className="text-[11px] font-black uppercase tracking-wider opacity-75">
            Segmento Hungry
          </div>
          <div className="font-display text-4xl mt-0.5 tabular-nums" data-testid="seg-hungry-count">
            {summary.segmentCounts.hungry}
          </div>
          <div className="text-[11px] mt-1 opacity-80">
            FIT + Prima Fila + 0 ordini + app + codice/prenotazione
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSegmentFilter((prev) => (prev === 'Loyal' ? 'all' : 'Loyal'))}
          className={`text-left rounded-2xl p-4 border-2 transition-colors cursor-pointer ${
            segmentFilter === 'Loyal'
              ? 'bg-[#C1FF72] text-[#221139] border-[#221139]'
              : 'bg-[#FFFAF0] text-[#221139] border-[#E4D8C1] hover:border-[#6F9C38]'
          }`}
        >
          <div className="text-[11px] font-black uppercase tracking-wider opacity-75">
            Segmento Loyal
          </div>
          <div className="font-display text-4xl mt-0.5 tabular-nums" data-testid="seg-loyal-count">
            {summary.segmentCounts.loyal}
          </div>
          <div className="text-[11px] mt-1 opacity-80">
            FIT + Classic 30gg &gt;= 3 + nessun Pass Sessione attivo
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSegmentFilter((prev) => (prev === 'ActivePass' ? 'all' : 'ActivePass'))}
          className={`text-left rounded-2xl p-4 border-2 transition-colors cursor-pointer ${
            segmentFilter === 'ActivePass'
              ? 'bg-[#221139] text-[#C1FF72] border-[#8C52FF]'
              : 'bg-[#FFFAF0] text-[#221139] border-[#E4D8C1] hover:border-[#8C52FF]'
          }`}
        >
          <div className="text-[11px] font-black uppercase tracking-wider opacity-75">
            Titolari Pass attivo
          </div>
          <div className="font-display text-4xl mt-0.5 tabular-nums" data-testid="seg-active-pass-count">
            {summary.segmentCounts.activePassHolders}
          </div>
          <div className="text-[11px] mt-1 opacity-80">
            Carnet attivo 5 Classic · esclusi da upsell Pass
          </div>
        </button>
      </div>

      {/* Filters & Search Bar */}
      <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#8C52FF]" />
            <h3 className="text-lg font-black text-[#221139]">
              Contatti Demo ({filteredContacts.length} di {contacts.length})
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowEmails((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3 py-1.5 rounded-lg border border-[#E4D8C1] bg-white text-[#221139] hover:border-[#8C52FF] cursor-pointer"
            >
              {showEmails ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showEmails ? 'Nascondi email demo' : 'Mostra email demo'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-[#5F4E70] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              aria-label="Cerca contatti demo"
              placeholder="Cerca nome, codice o ateneo..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#E4D8C1] text-xs sm:text-sm text-[#221139]"
            />
          </div>

          <select
            aria-label="Filtra per campus"
            value={campusFilter}
            onChange={(e) => setCampusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-[#E4D8C1] text-xs font-bold text-[#221139]"
          >
            <option value="all">Campus: Tutti</option>
            <option value="pilot">Solo campus pilota (FIT)</option>
            <option value="Politecnico - Leonardo">Politecnico - Leonardo</option>
            <option value="Universita di Milano-Bicocca">Universita di Milano-Bicocca</option>
            <option value="non_pilot">Fuori campus pilota / Altro</option>
          </select>

          <select
            aria-label="Filtra per lifecycle stage"
            value={lifecycleFilter}
            onChange={(e) => setLifecycleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-[#E4D8C1] text-xs font-bold text-[#221139]"
          >
            <option value="all">Lifecycle: Tutti</option>
            <option value="Lead">Lead</option>
            <option value="Marketing Qualified Lead">Marketing Qualified Lead</option>
            <option value="Sales Qualified Lead">Sales Qualified Lead</option>
            <option value="Customer">Customer</option>
            <option value="Other">Other (interni)</option>
          </select>

          <select
            aria-label="Filtra per canale"
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-[#E4D8C1] text-xs font-bold text-[#221139]"
          >
            <option value="all">Canale: Tutti</option>
            {uniqueChannels.map((ch) => (
              <option key={ch} value={ch}>
                {ch}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtra per segmento"
            value={segmentFilter}
            onChange={(e) => setSegmentFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-[#E4D8C1] text-xs font-bold text-[#221139]"
          >
            <option value="all">Segmento: Tutti</option>
            <option value="Curious">Curious</option>
            <option value="Hungry">Hungry</option>
            <option value="Loyal">Loyal</option>
            <option value="ActivePass">Titolari Pass Sessione attivo</option>
            <option value="FIT">Tutti i FIT</option>
            <option value="OutOrInternal">Fuori target / Interno</option>
          </select>
        </div>

        {/* Code Activated vs Redeemed Explanation */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F2E8FF] border border-[#D5B9FF] rounded-xl px-3.5 py-2.5 text-xs text-[#221139]">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-[#8C52FF] shrink-0" />
            <span>
              <strong>Codice attivato ≠ riscattato:</strong> attivati{' '}
              <strong>{summary.primaFilaActiveCodesCount}</strong> vs riscattati con acquisto{' '}
              <strong>{summary.primaFilaRedeemedCodesCount}</strong>. Nessuna profilazione alimentare persistente salvata nei contatti.
            </span>
          </div>
        </div>

        {/* Table + Detail Split */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <div className="xl:col-span-8 overflow-x-auto bg-white border border-[#E4D8C1] rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E4D8C1] text-[#5F4E70] text-[11px] uppercase tracking-wider bg-[#FFF3D6]/50">
                  <th className="py-2.5 px-3">Contatto</th>
                  <th className="py-2.5 px-2">Ateneo / Target</th>
                  <th className="py-2.5 px-2">Lifecycle</th>
                  <th className="py-2.5 px-2">Segmento</th>
                  <th className="py-2.5 px-2">Promo 3,45 €</th>
                  <th className="py-2.5 px-2 text-right">Ordini</th>
                  <th className="py-2.5 px-3">Pass Sessione</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4D8C1]/60">
                {filteredContacts.map((c) => {
                  const cls = classifyContact(c);
                  const isSelected = selectedContact?.id === c.id;
                  return (
                    <tr
                      key={c.id}
                      onClick={() => setSelectedContactId(c.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-[#F2E8FF]/70' : 'hover:bg-[#FFF3D6]/45'
                      }`}
                    >
                      <td className="py-2.5 px-3">
                        <div className="font-extrabold text-[#221139]">
                          {c.firstName} {c.lastName}
                        </div>
                        <div className="text-[11px] text-[#5F4E70]">
                          {c.contactCode} · {showEmails ? c.email : 'email demo nascosta'}
                        </div>
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="font-semibold text-[#221139]">{c.ateneo}</div>
                        <div className="text-[11px] text-[#5F4E70]">
                          {c.fasciaEta} · {c.tipoDiFrequentazione} · {c.canaleDiProvenienza}
                        </div>
                      </td>
                      <td className="py-2.5 px-2">
                        <span
                          className={`inline-block text-[10px] font-black px-2 py-0.5 rounded ${
                            c.lifecycleStage === 'Customer'
                              ? 'bg-[#C1FF72] text-[#221139]'
                              : c.lifecycleStage === 'Sales Qualified Lead'
                              ? 'bg-[#FF751F]/25 text-[#221139]'
                              : c.lifecycleStage === 'Other'
                              ? 'bg-slate-200 text-slate-700'
                              : 'bg-[#F2E8FF] text-[#221139]'
                          }`}
                        >
                          {c.lifecycleStage}
                        </span>
                      </td>
                      <td className="py-2.5 px-2">
                        {cls.isInternal ? (
                          <span className="text-[10px] font-bold text-[#5F4E70]">Utente interno</span>
                        ) : cls.isActivePassHolder ? (
                          <span className="inline-block text-[10px] font-black px-2 py-0.5 rounded bg-[#221139] text-[#C1FF72]">
                            Titolare Pass attivo
                          </span>
                        ) : cls.segment !== 'Nessuno' ? (
                          <span
                            className={`inline-block text-[10px] font-black px-2 py-0.5 rounded ${
                              cls.segment === 'Curious'
                                ? 'bg-[#8C52FF] text-[#FFF3D6]'
                                : cls.segment === 'Hungry'
                                ? 'bg-[#FF751F] text-[#221139]'
                                : 'bg-[#C1FF72] text-[#221139]'
                            }`}
                          >
                            {cls.segment}
                          </span>
                        ) : (
                          <span className="text-[11px] text-[#5F4E70]">
                            {cls.isFit ? 'FIT' : 'Fuori target FIT'}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="text-[11px] font-bold text-[#221139]">
                          Att: {c.codiceMetaPrezzoAttivato ? 'Sì' : 'No'}
                        </div>
                        <div className="text-[11px] text-[#5F4E70]">
                          Risc: {c.codiceMetaPrezzoUsato ? 'Sì' : 'No'}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-right font-black text-[#221139] tabular-nums">
                        {c.numeroAcquisti}
                      </td>
                      <td className="py-2.5 px-3 text-[11px] font-bold text-[#221139]">
                        {c.statoPassSessione}
                        {c.statoPassSessione === 'Attivo' && c.creditiPassSessioneResidui !== null
                          ? ` (${c.creditiPassSessioneResidui}/5)`
                          : ''}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Contact Detail Panel */}
          <div className="xl:col-span-4 bg-white border border-[#E4D8C1] rounded-xl p-4 space-y-3.5">
            {selectedContact ? (
              (() => {
                const cls = classifyContact(selectedContact);
                return (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider bg-[#FFF3D6] border border-[#E4D8C1] text-[#221139] px-2 py-0.5 rounded">
                          {selectedContact.isSnapshotSeed
                            ? `Snapshot ${formatItalianDate(selectedContact.snapshotDate)}`
                            : `Simulato ${formatItalianDate(selectedContact.snapshotDate)}`}
                        </span>
                        <h4 className="font-black text-lg text-[#221139] mt-1">
                          {selectedContact.firstName} {selectedContact.lastName}
                        </h4>
                        <div className="text-xs text-[#5F4E70]">
                          Chiave ID: {showEmails ? selectedContact.email : `${selectedContact.contactCode} (email nascosta)`}
                        </div>
                      </div>
                      {cls.isInternal && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-black bg-slate-200 text-slate-800 px-2 py-1 rounded">
                          <ShieldAlert className="w-3 h-3" /> Interno
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-lg p-2">
                        <div className="text-[10px] text-[#5F4E70]">Ateneo &amp; Target</div>
                        <div className="font-bold text-[#221139]">
                          {selectedContact.ateneo} ({selectedContact.fasciaEta} · {selectedContact.tipoDiFrequentazione})
                        </div>
                      </div>
                      <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-lg p-2">
                        <div className="text-[10px] text-[#5F4E70]">FIT / Segmento</div>
                        <div className="font-bold text-[#221139]">
                          {cls.isActivePassHolder
                            ? 'Sì · Titolare Pass attivo'
                            : cls.isFit
                            ? `Sì · ${cls.segment}`
                            : cls.isInternal
                            ? 'Escluso (Interno)'
                            : 'Fuori target FIT'}
                        </div>
                      </div>
                      <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-lg p-2">
                        <div className="text-[10px] text-[#5F4E70]">App attiva / Prenotazione</div>
                        <div className="font-bold text-[#221139]">
                          App: {selectedContact.appAttivata ? 'Sì' : 'No'} · Ris:{' '}
                          {selectedContact.prenotazioneAttiva ? 'Attiva' : 'No'}
                        </div>
                      </div>
                      <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-lg p-2">
                        <div className="text-[10px] text-[#5F4E70]">Codice -50% (3,45 €)</div>
                        <div className="font-bold text-[#221139]">
                          Attivato: {selectedContact.codiceMetaPrezzoAttivato ? 'Sì' : 'No'} · Riscattato:{' '}
                          {selectedContact.codiceMetaPrezzoUsato ? 'Sì' : 'No'}
                        </div>
                      </div>
                      <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-lg p-2">
                        <div className="text-[10px] text-[#5F4E70]">Ordini / Classic 30gg</div>
                        <div className="font-bold text-[#221139] tabular-nums">
                          {selectedContact.numeroAcquisti} totali · {selectedContact.acquistiClassic30Giorni} Classic 30gg
                        </div>
                      </div>
                      <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-lg p-2">
                        <div className="text-[10px] text-[#5F4E70]">Pass Sessione (carnet 30 gg)</div>
                        <div className="font-bold text-[#221139]">
                          {selectedContact.statoPassSessione}
                          {selectedContact.creditiPassSessioneResidui !== null
                            ? ` (${selectedContact.creditiPassSessioneResidui}/5 cred.)`
                            : ''}
                          {selectedContact.dataScadenzaPassSessione
                            ? ` · scad. ${formatItalianDate(selectedContact.dataScadenzaPassSessione)}`
                            : ''}
                          {selectedContact.numeroPassSessioneAcquistati > 0
                            ? ` · ${selectedContact.numeroPassSessioneAcquistati} acq.`
                            : ''}
                        </div>
                      </div>
                    </div>

                    <div className="text-xs space-y-1 bg-[#FFFAF0] border border-[#E4D8C1] rounded-lg p-2.5">
                      <div className="font-bold text-[#221139]">Date acquisti (formato italiano)</div>
                      <div className="text-[#5F4E70]">
                        1°: <strong>{formatItalianDate(selectedContact.dataPrimoAcquisto)}</strong> · 2°:{' '}
                        <strong>{formatItalianDate(selectedContact.dataSecondoAcquisto)}</strong> · Ultimo:{' '}
                        <strong>{formatItalianDate(selectedContact.dataUltimoAcquisto)}</strong>
                      </div>
                    </div>

                    <div className="text-xs space-y-1.5">
                      <div className="font-bold text-[#221139]">Contenuti visti (separati da ;)</div>
                      {selectedContact.contenutiVisti.length === 0 ? (
                        <div className="text-[#5F4E70]">Nessun contenuto registrato.</div>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {selectedContact.contenutiVisti.map((cv) => (
                            <span
                              key={cv}
                              className="bg-[#F2E8FF] text-[#221139] font-semibold px-2 py-0.5 rounded-md text-[11px]"
                            >
                              {cv}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {!cls.isInternal && (
                      <button
                        type="button"
                        onClick={() => onSelectForSimulation(selectedContact.id)}
                        className="w-full inline-flex items-center justify-center gap-1.5 bg-[#221139] text-[#FFF3D6] font-extrabold text-xs px-4 py-2.5 rounded-xl hover:bg-[#30124D] cursor-pointer"
                      >
                        <UserCheck className="w-4 h-4 text-[#C1FF72]" />
                        <span>Simula eventi per questo contatto →</span>
                      </button>
                    )}
                  </>
                );
              })()
            ) : (
              <div className="text-xs text-[#5F4E70]">Seleziona un contatto per vedere i dettagli.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
