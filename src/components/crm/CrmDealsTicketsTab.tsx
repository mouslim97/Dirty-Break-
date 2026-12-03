import { FormEvent, useState } from 'react';
import { Briefcase, CheckCircle2, LifeBuoy, Plus, ShieldCheck } from 'lucide-react';
import {
  B2BDeal,
  CrmModuleState,
  DEAL_STAGES,
  DealStage,
  SupportTicket,
  formatItalianDate,
} from '../../lib/crmModel.ts';

interface CrmDealsTicketsTabProps {
  crm: CrmModuleState;
  onMoveDeal: (dealId: string, stage: DealStage, note?: string) => void;
  onOpenTicket: (input: {
    subject: string;
    description: string;
    campus: string;
    contactId: string;
    category: SupportTicket['category'];
  }) => void;
  onResolveTicket: (ticketId: string, resolutionNote: string) => void;
}

export function CrmDealsTicketsTab({
  crm,
  onMoveDeal,
  onOpenTicket,
  onResolveTicket,
}: CrmDealsTicketsTabProps) {
  const [ticketSubject, setTicketSubject] = useState(
    'Sportello distributore refrigerato non sbloccato al Corner',
  );
  const [ticketDesc, setTicketDesc] = useState(
    'Segnalazione demo: sportello bloccato post-pagamento; verifica stato macchina e storno simulato.',
  );
  const [ticketCampus, setTicketCampus] = useState('Politecnico - Leonardo');
  const [ticketCategory, setTicketCategory] =
    useState<SupportTicket['category']>('Erogazione distributore');
  const [resolutionDrafts, setResolutionDrafts] = useState<Record<string, string>>({});

  const handleCreateTicket = (e: FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim()) return;
    onOpenTicket({
      subject: ticketSubject,
      description: ticketDesc,
      campus: ticketCampus,
      contactId: crm.contacts[0]?.id ?? 'luca.ferraro@esempio.it',
      category: ticketCategory,
    });
    setTicketSubject('');
    setTicketDesc('');
  };

  return (
    <div className="space-y-7">
      {/* B2B DEALS PIPELINE BOARD */}
      <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-block bg-[#221139] text-[#C1FF72] text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded">
              Pipeline B2B Atenei — Separata dai contatti B2C
            </span>
            <h3 className="text-lg font-black text-[#221139] mt-1 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-[#8C52FF]" />
              <span>Board Deals B2B (6 fasi con probabilità e criteri)</span>
            </h3>
            <p className="text-xs text-[#5F4E70]">
              Spostare un deal aggiorna il log B2B dedicato e <strong>non modifica alcun contatto B2C</strong>.
            </p>
          </div>
        </div>

        {/* 6 Stage Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {DEAL_STAGES.map((stageMeta) => {
            const stageDeals = crm.deals.filter((d) => d.stage === stageMeta.stage);
            return (
              <div
                key={stageMeta.stage}
                data-testid={`deal-col-${stageMeta.stage}`}
                className="bg-white border border-[#E4D8C1] rounded-xl p-3.5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 border-b border-[#E4D8C1] pb-2">
                    <span className="font-extrabold text-xs text-[#221139]">{stageMeta.stage}</span>
                    <span
                      className={`text-[11px] font-black px-2 py-0.5 rounded tabular-nums ${
                        stageMeta.probability === 100
                          ? 'bg-[#C1FF72] text-[#221139]'
                          : stageMeta.probability === 0
                          ? 'bg-slate-200 text-slate-700'
                          : 'bg-[#F2E8FF] text-[#221139]'
                      }`}
                    >
                      {stageMeta.probability}%
                    </span>
                  </div>

                  <p className="text-[11px] text-[#5F4E70] leading-snug">
                    <strong>Criterio:</strong> {stageMeta.criteria}
                  </p>

                  <div className="space-y-2">
                    {stageDeals.length === 0 ? (
                      <div className="text-[11px] text-[#5F4E70]/70 italic border border-dashed border-[#E4D8C1] rounded-lg p-2.5 text-center">
                        Nessun deal in questa fase
                      </div>
                    ) : (
                      stageDeals.map((deal: B2BDeal) => (
                        <div
                          key={deal.id}
                          data-testid={`deal-card-${deal.id}`}
                          className="bg-[#FFF3D6]/60 border border-[#E4D8C1] rounded-lg p-3 space-y-2"
                        >
                          <div className="font-extrabold text-xs text-[#221139]">{deal.title}</div>
                          <div className="text-[11px] text-[#5F4E70]">
                            {deal.organization} · {deal.estimatedCorners} Corner
                          </div>
                          <div className="text-[11px] text-[#5F4E70] leading-snug">{deal.notes}</div>
                          <div>
                            <label
                              htmlFor={`move-${deal.id}`}
                              className="block text-[10px] font-bold uppercase text-[#5F4E70] mb-1"
                            >
                              Sposta fase B2B
                            </label>
                            <select
                              id={`move-${deal.id}`}
                              value={deal.stage}
                              onChange={(e) => onMoveDeal(deal.id, e.target.value as DealStage)}
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#E4D8C1] text-xs font-bold text-[#221139]"
                            >
                              {DEAL_STAGES.map((opt) => (
                                <option key={opt.stage} value={opt.stage}>
                                  {opt.stage} ({opt.probability}%)
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* B2B Deal Audit Log */}
        <div className="bg-white border border-[#E4D8C1] rounded-xl p-3.5 space-y-2">
          <div className="text-xs font-extrabold text-[#221139]">
            Log spostamenti Deals B2B ({crm.dealLogs.length})
          </div>
          {crm.dealLogs.length === 0 ? (
            <div className="text-xs text-[#5F4E70]">
              Nessuno spostamento B2B registrato nella sessione. Prova a spostare &quot;Statale – nuovo
              distributore&quot;.
            </div>
          ) : (
            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {crm.dealLogs.map((log) => (
                <div
                  key={log.id}
                  className="text-xs bg-[#FFF3D6]/50 border border-[#E4D8C1] rounded-lg px-3 py-1.5 flex flex-wrap items-center justify-between gap-2"
                >
                  <span>
                    <strong>{log.dealTitle}</strong>: {log.fromStage} → <strong>{log.toStage}</strong>
                  </span>
                  <span className="text-[11px] text-[#5F4E70]">{log.note}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* SUPPORT TICKETS AREA (SEPARATED) */}
      <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block bg-[#FF751F] text-[#221139] text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded">
              Area Assistenza Separata · Nessuna integrazione n8n reale
            </span>
            <h3 className="text-lg font-black text-[#221139] mt-1 flex items-center gap-2">
              <LifeBuoy className="w-5 h-5 text-[#FF751F]" />
              <span>Tickets Assistenza Corner &amp; Rimborsi Demo</span>
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Open New Simulated Ticket */}
          <form
            onSubmit={handleCreateTicket}
            className="lg:col-span-5 bg-white border border-[#E4D8C1] rounded-xl p-4 space-y-3"
          >
            <div className="font-extrabold text-sm text-[#221139]">Simula apertura ticket</div>
            <div>
              <label htmlFor="tckSubj" className="block text-xs font-bold text-[#221139] mb-1">
                Oggetto segnalazione
              </label>
              <input
                id="tckSubj"
                type="text"
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#FFF3D6]/40 border border-[#E4D8C1] text-xs text-[#221139]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="tckCat" className="block text-xs font-bold text-[#221139] mb-1">
                  Categoria
                </label>
                <select
                  id="tckCat"
                  value={ticketCategory}
                  onChange={(e) => setTicketCategory(e.target.value as SupportTicket['category'])}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#FFF3D6]/40 border border-[#E4D8C1] text-xs font-bold text-[#221139]"
                >
                  <option value="Erogazione distributore">Erogazione distributore</option>
                  <option value="Pagamento / Promo">Pagamento / Promo</option>
                  <option value="Pass Sessione">Pass Sessione</option>
                  <option value="Altro">Altro</option>
                </select>
              </div>
              <div>
                <label htmlFor="tckCamp" className="block text-xs font-bold text-[#221139] mb-1">
                  Campus Corner
                </label>
                <select
                  id="tckCamp"
                  value={ticketCampus}
                  onChange={(e) => setTicketCampus(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#FFF3D6]/40 border border-[#E4D8C1] text-xs font-bold text-[#221139]"
                >
                  <option value="Politecnico - Leonardo">Politecnico - Leonardo</option>
                  <option value="Universita di Milano-Bicocca">Universita di Milano-Bicocca</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="tckDesc" className="block text-xs font-bold text-[#221139] mb-1">
                Dettaglio fittizio
              </label>
              <textarea
                id="tckDesc"
                rows={2}
                value={ticketDesc}
                onChange={(e) => setTicketDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#FFF3D6]/40 border border-[#E4D8C1] text-xs text-[#221139]"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 bg-[#221139] text-[#FFF3D6] font-extrabold text-xs px-4 py-2.5 rounded-xl cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#C1FF72]" />
              <span>Simula apertura ticket</span>
            </button>
          </form>

          {/* Tickets List */}
          <div className="lg:col-span-7 space-y-2.5">
            {crm.tickets.map((t) => (
              <div
                key={t.id}
                className="bg-white border border-[#E4D8C1] rounded-xl p-4 space-y-2 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-extrabold text-[#221139]">
                    {t.id} · {t.subject}
                  </div>
                  <span
                    className={`font-black px-2.5 py-0.5 rounded-lg ${
                      t.status === 'Risolto'
                        ? 'bg-[#C1FF72] text-[#221139]'
                        : 'bg-[#FF751F]/25 text-[#221139]'
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
                <div className="text-[#5F4E70]">
                  {t.campus} · {t.category} · Ref: {t.contactLabel} · Data:{' '}
                  {formatItalianDate(t.createdAt)}
                </div>
                <p className="text-[#221139]">{t.description}</p>

                {t.status === 'Aperto' ? (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      aria-label={`Nota risoluzione ${t.id}`}
                      placeholder="Esito: sblocco sportello / rimborso simulato..."
                      value={resolutionDrafts[t.id] ?? ''}
                      onChange={(e) =>
                        setResolutionDrafts((prev) => ({ ...prev, [t.id]: e.target.value }))
                      }
                      className="flex-1 min-w-[180px] px-3 py-1.5 rounded-lg bg-[#FFF3D6]/40 border border-[#E4D8C1] text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onResolveTicket(
                          t.id,
                          resolutionDrafts[t.id] || 'Sblocco sportello e storno simulato confermati',
                        )
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#C1FF72] text-[#221139] font-extrabold cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Simula risoluzione</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-[#221139] font-semibold bg-[#F2E8FF] px-3 py-1.5 rounded-lg">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#8C52FF]" />
                    <span>Risolto: {t.resolutionNote}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
