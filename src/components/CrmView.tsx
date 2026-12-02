import { Download, Filter, RotateCcw, Users, Zap, CheckCircle2, Clock } from 'lucide-react';
import { useState } from 'react';
import { CampusId, SEEDED_CRM_COHORT } from '../data/menuData.ts';
import { DemoState, buildEventsCsv, deriveCrmMetrics, formatEuro } from '../lib/dirtyBreakLogic.ts';

interface CrmViewProps {
  state: DemoState;
  onResetDemo: () => void;
}

export function CrmView({ state, onResetDemo }: CrmViewProps) {
  const [scope, setScope] = useState<'combined' | 'session'>('combined');
  const [campusFilter, setCampusFilter] = useState<'all' | CampusId>('all');

  const metrics = deriveCrmMetrics(state);
  const kpi = scope === 'combined' ? metrics.cohortCombined : metrics.session;

  const sessionLeadRow = {
    id: 'STUDENTE-001 (Tu)',
    alias: 'Sessione Browser Locale',
    campus: state.campus,
    stage: state.pass
      ? ('Abbonato' as const)
      : state.purchases > 0
      ? ('Cliente' as const)
      : state.events.some((e) => e.event === 'piatto_visualizzato' || e.event === 'pasto_riservato')
      ? ('Interesse' as const)
      : state.lead
      ? ('Contatto' as const)
      : ('Scoperta' as const),
    purchases: state.purchases,
    hasPass: state.pass,
    joinedAt: state.leadJoinedAt ?? new Date().toISOString(),
  };

  const allContacts =
    scope === 'combined' ? [sessionLeadRow, ...SEEDED_CRM_COHORT] : [sessionLeadRow];

  const filteredContacts =
    campusFilter === 'all' ? allContacts : allContacts.filter((c) => c.campus === campusFilter);

  const handleExportCsv = () => {
    const csv = buildEventsCsv(state.events);
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'dirty-break-eventi-demo.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-10 space-y-7">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-block bg-[#8C52FF] text-[#FFF3D6] text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded">
            CRM &amp; Marketing Automation (Concept HubSpot)
          </span>
          <h2 className="font-display text-4xl sm:text-5xl text-[#221139] leading-none">
            DAL CONTATTO ALLA FEDELTÀ.
          </h2>
          <p className="text-sm sm:text-base text-[#5F4E70] max-w-2xl">
            Dashboard dimostrativa con KPI, customer journey, trigger di automazione ed esportazione CSV alimentata
            dalle interazioni reali con il prototipo e da una coorte campus fittizia.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex rounded-xl border border-[#E4D8C1] bg-[#FFFAF0] p-1">
            <button
              type="button"
              onClick={() => setScope('combined')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                scope === 'combined' ? 'bg-[#221139] text-[#FFF3D6]' : 'text-[#5F4E70]'
              }`}
            >
              Coorte + Sessione
            </button>
            <button
              type="button"
              onClick={() => setScope('session')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                scope === 'session' ? 'bg-[#221139] text-[#FFF3D6]' : 'text-[#5F4E70]'
              }`}
            >
              Solo STUDENTE-001
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 border-2 border-[#221139] text-[#221139] font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-xl hover:bg-[#221139]/5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Esporta CSV</span>
          </button>

          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 bg-[#221139] text-[#FFF3D6] font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-xl cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Azzera demo</span>
          </button>
        </div>
      </div>

      <div className="bg-[#F2E8FF] border border-[#D5B9FF] rounded-xl p-3.5 text-xs sm:text-sm text-[#221139]">
        Nessuna integrazione HubSpot attiva, nessuna email o push reale inviata. Tutti i contatti e i volumi di coorte
        sono dati fittizi a scopo didattico.
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {[
          { label: 'Iscrizioni Prima Fila', value: String(kpi.signups) },
          { label: 'Prenotazioni 15m', value: String(kpi.reservations) },
          { label: 'Acquisti / Ritiri', value: String(kpi.pickups) },
          { label: 'Tasso Conversione', value: `${kpi.conversionRate}%` },
          { label: 'Break Pass Attivi', value: String(kpi.passActivations) },
          { label: 'Ricavo Simulato', value: formatEuro(kpi.simulatedRevenue) },
        ].map((item) => (
          <div key={item.label} className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#5F4E70]">{item.label}</div>
            <div className="font-display text-3xl sm:text-4xl text-[#221139] mt-1 tabular-nums">{item.value}</div>
          </div>
        ))}
      </div>

      {/* Customer Journey 5-Stage Pipeline */}
      <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg font-black text-[#221139]">Customer Journey Pipeline</h3>
          <span className="text-xs font-semibold text-[#5F4E70]">Evidenziato in verde = raggiunto da STUDENTE-001</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {metrics.pipeline.map((stage) => (
            <div
              key={stage.step}
              className={`rounded-xl p-3.5 border text-center transition-colors ${
                stage.sessionReached
                  ? 'bg-[#C1FF72] border-[#6F9C38] text-[#221139]'
                  : 'bg-white border-[#E4D8C1] text-[#221139]'
              }`}
            >
              <div className="text-xs font-black uppercase tracking-wider">
                {stage.step}. {stage.label}
              </div>
              <div className="font-display text-3xl mt-1 tabular-nums">
                {scope === 'combined' ? stage.cohortCount : stage.sessionReached ? 1 : 0}
              </div>
              <div className="text-[11px] font-semibold mt-0.5">
                {stage.sessionReached ? 'Raggiunto nella demo' : 'Non ancora raggiunto'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Automations + Contacts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Automation Workflows */}
        <div className="lg:col-span-6 bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-[#FF751F]" />
            <h3 className="text-lg font-black text-[#221139]">Automazioni e Trigger (Simulati)</h3>
          </div>
          <div className="space-y-3">
            {metrics.automations.map((auto) => {
              const active = auto.status === 'Attivata nella sessione';
              return (
                <div key={auto.id} className="bg-white border border-[#E4D8C1] rounded-xl p-4 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-extrabold text-sm text-[#221139]">{auto.name}</span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-black px-2 py-0.5 rounded ${
                        active ? 'bg-[#C1FF72] text-[#221139]' : 'bg-[#FFF3D6] text-[#5F4E70]'
                      }`}
                    >
                      {active ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                      {auto.status}
                    </span>
                  </div>
                  <div className="text-xs text-[#5F4E70]">
                    <strong>Trigger:</strong> {auto.trigger}
                  </div>
                  <div className="text-xs text-[#5F4E70]">
                    <strong>Azione:</strong> {auto.action}
                  </div>
                  {scope === 'combined' && (
                    <div className="text-[11px] font-bold text-[#8C52FF] tabular-nums">
                      Esecuzioni coorte demo: {auto.executions}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Contacts & Cohort Table */}
        <div className="lg:col-span-6 bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#8C52FF]" />
              <h3 className="text-lg font-black text-[#221139]">Contatti &amp; Lifecycle</h3>
            </div>
            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-[#5F4E70]" />
              <select
                aria-label="Filtra contatti per campus"
                value={campusFilter}
                onChange={(e) => setCampusFilter(e.target.value as 'all' | CampusId)}
                className="text-xs font-bold bg-white border border-[#E4D8C1] rounded-lg px-2.5 py-1.5 text-[#221139]"
              >
                <option value="all">Tutti i campus</option>
                <option value="Politecnico – Leonardo">Politecnico – Leonardo</option>
                <option value="Milano-Bicocca">Milano-Bicocca</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E4D8C1] text-[#5F4E70] text-[11px] uppercase tracking-wider">
                  <th className="py-2 pr-3">ID Contatto</th>
                  <th className="py-2 pr-3">Campus</th>
                  <th className="py-2 pr-3">Stadio</th>
                  <th className="py-2 text-right">Acquisti</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4D8C1]/60">
                {filteredContacts.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FFF3D6]/50">
                    <td className="py-2.5 pr-3">
                      <div className="font-bold text-[#221139]">{c.id}</div>
                      <div className="text-[11px] text-[#5F4E70]">{c.alias}</div>
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-[#221139]">{c.campus}</td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={`inline-block text-[11px] font-extrabold px-2 py-0.5 rounded ${
                          c.stage === 'Abbonato'
                            ? 'bg-[#C1FF72] text-[#221139]'
                            : c.stage === 'Cliente'
                            ? 'bg-[#FF751F]/25 text-[#221139]'
                            : 'bg-[#F2E8FF] text-[#221139]'
                        }`}
                      >
                        {c.stage}
                      </span>
                    </td>
                    <td className="py-2.5 text-right font-bold text-[#221139] tabular-nums">{c.purchases}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Live Event Stream */}
      <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-black text-[#221139]">Registro degli eventi (Sessione live)</h3>
            <p className="text-xs text-[#5F4E70]">
              Eventi tracciati localmente mentre navighi tra Sito e App. Esportabili in CSV.
            </p>
          </div>
          <span className="text-xs font-extrabold bg-[#FFF3D6] border border-[#E4D8C1] px-2.5 py-1 rounded-lg tabular-nums">
            {state.events.length} eventi registrati
          </span>
        </div>

        {state.events.length === 0 ? (
          <div className="text-sm text-[#5F4E70] bg-white border border-dashed border-[#E4D8C1] rounded-xl p-5 text-center">
            Nessun evento registrato in questa sessione. Prova a iscriverti a Prima Fila, visualizzare un piatto,
            prenotare e ritirare un pasto o attivare Break Pass.
          </div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {state.events
              .slice()
              .reverse()
              .map((ev) => (
                <div
                  key={ev.id}
                  className="bg-white border border-[#E4D8C1] rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-xs font-semibold text-[#5F4E70] tabular-nums shrink-0 mt-0.5">
                      {new Date(ev.time).toLocaleTimeString('it-IT')}
                    </span>
                    <div>
                      <div className="text-sm font-extrabold text-[#221139]">{ev.event.replaceAll('_', ' ')}</div>
                      <div className="text-xs text-[#5F4E70]">{ev.detail}</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#8C52FF] shrink-0">{ev.campus}</span>
                </div>
              ))}
          </div>
        )}
      </div>
    </section>
  );
}
