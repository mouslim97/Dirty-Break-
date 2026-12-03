import { AlertTriangle, BarChart3, Layers, Target, TrendingUp } from 'lucide-react';
import { CrmModuleState, CrmSummaryMetrics, formatItalianDate } from '../../lib/crmModel.ts';

interface CrmDashboardTabProps {
  crm: CrmModuleState;
  summary: CrmSummaryMetrics;
}

export function CrmDashboardTab({ crm, summary }: CrmDashboardTabProps) {
  const primaFilaDemoRate =
    summary.primaFilaEligibleSignups > 0
      ? ((summary.primaFilaCustomers / summary.primaFilaEligibleSignups) * 100)
          .toFixed(1)
          .replace('.', ',')
      : 'N/D';

  const kpiCards = [
    {
      title: 'Nuovi clienti',
      demoValue: String(summary.customerCount),
      realValue: 'N/D',
      target: '300 entro 31/05/2027',
      formula: 'Conteggio contatti esterni con >= 1 acquisto valido (Customer)',
      source: 'CRM Demo + Checkout App',
      period: '01/03/2027 – 31/05/2027 (3 mesi)',
      frequency: 'Settimanale (quotidiana al lancio)',
      owner: 'Growth & Acquisition Lead',
      note: 'Esclude utenti interni (Other)',
    },
    {
      title: 'Conversione Prima Fila',
      demoValue: `${summary.primaFilaCustomers}/${summary.primaFilaEligibleSignups} (${primaFilaDemoRate}% snapshot)`,
      realValue: 'N/D',
      target: '200 / 600 = 33,3% (ipotesi)',
      formula: '(Iscritti Prima Fila con >= 1 ordine / Totale iscritti PF eleggibili) × 100',
      source: 'Landing Prima Fila (Web) + Ordini App',
      period: 'Finestra lancio 01–07/03/2027',
      frequency: 'Giornaliera al lancio, poi settimanale',
      owner: 'CRM & Lifecycle Lead',
      note: 'Numero in fase != tasso di conversione',
    },
    {
      title: 'CAC (Costo Acquisizione)',
      demoValue: 'N/D',
      realValue: 'N/D',
      target: '< 3,00 € al 6° mese attivo',
      formula: 'Costi acquisizione del periodo / Nuovi clienti acquisiti stesso periodo',
      source: 'Ad Manager (TikTok/IG) + Offline QR + CRM',
      period: 'Mese 6 attivo (costi e acquisizioni stessa finestra)',
      frequency: 'Mensile',
      owner: 'Marketing & Finance Lead',
      note: 'Spesa media reale non disponibile in demo (N/D, mai 0 €)',
    },
    {
      title: 'Riacquisto entro 60 giorni',
      demoValue: 'N/D',
      realValue: 'N/D',
      target: '>= 30% (solo coorti mature >= 60 gg)',
      formula: '(Clienti coorte >= 60 gg con >= 2 ordini entro 60 gg / Clienti coorte) × 100',
      source: 'Storico Ordini App (coorti mature)',
      period: 'Finestra mobile 60 giorni dal 1° acquisto',
      frequency: 'Mensile a maturazione coorte',
      owner: 'Retention & Product Lead',
      note: 'Snapshot al 31/03/2027 (30 gg dal lancio): coorti non ancora mature a 60 gg',
    },
    {
      title: 'Riacquisto Pass Sessione',
      demoValue:
        summary.passRepurchaseRate60d !== null
          ? `${summary.passRepurchaseRate60d.toFixed(1).replace('.', ',')}% (${summary.passRepurchaseCount60d}/${summary.passMatureCohortCount60d})`
          : 'N/D',
      realValue: 'N/D',
      target: '>= 50% entro 60 giorni',
      formula: '(Clienti >= 2 Pass Sessione entro 60 gg dal 1° Pass / Clienti coorte Pass >= 60 gg) × 100',
      source: 'Archivio acquisti Pass Sessione (carnet 29,90 €)',
      period: 'Finestra mobile 60 giorni dal 1° Pass Sessione',
      frequency: 'Mensile a maturazione coorte',
      owner: 'Retention & CRM Lead',
      note: `Pass attivi: ${summary.activePassSessioneCount} · Pass acquistati tot.: ${summary.totalPassSessionePurchased} (al 31/03/2027 coorti Pass < 60 gg)`,
    },
  ];

  const primaFilaFunnelSteps = [
    { label: 'Iscritti Prima Fila (Web, prima app)', target: 600, rate: '100% base' },
    { label: 'App attivata', target: 480, rate: '80% su iscritti' },
    { label: 'Codice 3,45 € attivato', target: 360, rate: '75% su app' },
    { label: 'Clienti Prima Fila', target: 200, rate: '55,6% su codice' },
  ];

  const ordinaryFunnelSteps = [
    { label: 'Visite web / impression', target: '60.000', rate: '100% traffico' },
    { label: 'Lead acquisiti', target: '2.400', rate: '4,0% su visite' },
    { label: 'Download app', target: '300', rate: '12,5% su lead' },
    { label: 'Clienti ordinari', target: '100', rate: '33,3% su download' },
  ];

  const sourceTargets = [
    { label: 'Ads (TikTok / Instagram)', target: 300, share: '50,0%', color: 'bg-[#8C52FF]' },
    { label: 'QR locandine in campus', target: 120, share: '20,0%', color: 'bg-[#FF751F]' },
    { label: 'Ambassador & Creator', target: 100, share: '16,7%', color: 'bg-[#C1FF72]' },
    { label: 'Organico & Passaparola', target: 80, share: '13,3%', color: 'bg-[#221139]' },
  ];

  return (
    <div className="space-y-6">
      {/* Snapshot Status Strip */}
      <div className="bg-[#221139] text-[#FFF3D6] rounded-2xl p-5 sm:p-6 space-y-4 border-2 border-[#221139]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block bg-[#C1FF72] text-[#221139] text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded">
              Snapshot Demo (arricchito al 31/03/2027)
            </span>
            <h3 className="font-display text-2xl sm:text-3xl tracking-wide mt-1">
              STATO CORRENTE DATABASE DEMO
            </h3>
          </div>
          <div className="text-xs font-bold text-[#FFF3D6]/85 bg-white/10 px-3 py-1.5 rounded-xl">
            Data simulatore eventi attiva: <span className="text-[#C1FF72]">{formatItalianDate(crm.demoDate)}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white/10 rounded-xl p-3.5 border border-white/10">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#FFF3D6]/75">
              Contatti nel DB
            </div>
            <div className="font-display text-4xl text-[#FFF3D6] mt-0.5 tabular-nums" data-testid="kpi-total-contacts">
              {summary.totalContacts}
            </div>
            <div className="text-[11px] text-[#FFF3D6]/75">
              {summary.externalContacts} esterni · {summary.internalContacts} interni (esclusi)
            </div>
          </div>

          <div className="bg-white/10 rounded-xl p-3.5 border border-white/10">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#FFF3D6]/75">
              Campus pilota
            </div>
            <div className="font-display text-4xl text-[#C1FF72] mt-0.5 tabular-nums" data-testid="kpi-pilot-campus">
              {summary.pilotCampusCount}
            </div>
            <div className="text-[11px] text-[#FFF3D6]/75">Politecnico + Bicocca (FIT: {summary.segmentCounts.fitTotal})</div>
          </div>

          <div className="bg-white/10 rounded-xl p-3.5 border border-white/10">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#FFF3D6]/75">
              Customer
            </div>
            <div className="font-display text-4xl text-[#FF751F] mt-0.5 tabular-nums" data-testid="kpi-customers">
              {summary.customerCount}
            </div>
            <div className="text-[11px] text-[#FFF3D6]/75">Clienti unici con &gt;= 1 acquisto</div>
          </div>

          <div className="bg-white/10 rounded-xl p-3.5 border border-white/10">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#FFF3D6]/75">
              Ordini validi
            </div>
            <div className="font-display text-4xl text-[#FFF3D6] mt-0.5 tabular-nums" data-testid="kpi-orders">
              {summary.totalValidOrders}
            </div>
            <div className="text-[11px] text-[#FFF3D6]/75">Esclusi annulli/rimborsi</div>
          </div>
        </div>

        {/* Lifecycle & Segment Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#C1FF72] mb-2">
              Distribuzione Lifecycle (Snapshot, non tasso di conversione)
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-bold" data-testid="lifecycle-summary">
              <span className="bg-white/10 px-2.5 py-1 rounded-lg tabular-nums">
                Lead: {summary.lifecycleCounts.Lead}
              </span>
              <span className="bg-white/10 px-2.5 py-1 rounded-lg tabular-nums">
                MQL: {summary.lifecycleCounts['Marketing Qualified Lead']}
              </span>
              <span className="bg-white/10 px-2.5 py-1 rounded-lg tabular-nums">
                SQL: {summary.lifecycleCounts['Sales Qualified Lead']}
              </span>
              <span className="bg-[#FF751F] text-[#221139] px-2.5 py-1 rounded-lg tabular-nums font-black">
                Customer: {summary.lifecycleCounts.Customer}
              </span>
              <span className="bg-white/10 text-[#FFF3D6]/75 px-2.5 py-1 rounded-lg tabular-nums">
                Other (interni): {summary.lifecycleCounts.Other}
              </span>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#C1FF72] mb-2">
              Segmenti FIT Ricalcolati Live
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-bold" data-testid="segment-summary">
              <span className="bg-[#8C52FF] text-[#FFF3D6] px-2.5 py-1 rounded-lg tabular-nums">
                Curious: {summary.segmentCounts.curious}
              </span>
              <span className="bg-[#FF751F] text-[#221139] px-2.5 py-1 rounded-lg tabular-nums">
                Hungry: {summary.segmentCounts.hungry}
              </span>
              <span className="bg-[#C1FF72] text-[#221139] px-2.5 py-1 rounded-lg tabular-nums">
                Loyal: {summary.segmentCounts.loyal}
              </span>
              <span className="bg-white text-[#221139] px-2.5 py-1 rounded-lg tabular-nums font-black">
                Titolari Pass attivo: {summary.segmentCounts.activePassHolders}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-[#8C52FF]" />
            <h3 className="text-lg font-black text-[#221139]">
              5 KPI di Piano (Snapshot Demo vs Target vs Dati Reali)
            </h3>
          </div>
          <span className="text-xs font-semibold text-[#5F4E70]">
            I dati reali mancanti mostrano sempre <strong>N/D</strong> (mai 0)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {kpiCards.map((kpi) => (
            <article
              key={kpi.title}
              className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-black text-base text-[#221139]">{kpi.title}</h4>
                  <span className="text-[11px] font-black bg-[#F2E8FF] text-[#221139] px-2 py-0.5 rounded shrink-0">
                    Reale: {kpi.realValue}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-white border border-[#E4D8C1] rounded-xl p-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F4E70]">
                      Valore Demo
                    </div>
                    <div className="text-sm font-black text-[#221139] mt-0.5 tabular-nums">
                      {kpi.demoValue}
                    </div>
                  </div>
                  <div className="bg-[#FFF3D6] border border-[#E4D8C1] rounded-xl p-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F4E70]">
                      Target
                    </div>
                    <div className="text-sm font-black text-[#221139] mt-0.5">{kpi.target}</div>
                  </div>
                </div>
              </div>

              <dl className="text-xs text-[#5F4E70] space-y-1 border-t border-[#E4D8C1]/70 pt-2.5">
                <div>
                  <dt className="inline font-bold text-[#221139]">Formula: </dt>
                  <dd className="inline">{kpi.formula}</dd>
                </div>
                <div>
                  <dt className="inline font-bold text-[#221139]">Fonte: </dt>
                  <dd className="inline">{kpi.source}</dd>
                </div>
                <div>
                  <dt className="inline font-bold text-[#221139]">Periodo: </dt>
                  <dd className="inline">{kpi.period}</dd>
                </div>
                <div className="flex flex-wrap gap-x-3">
                  <span>
                    <strong className="text-[#221139]">Frequenza:</strong> {kpi.frequency}
                  </span>
                  <span>
                    <strong className="text-[#221139]">Owner:</strong> {kpi.owner}
                  </span>
                </div>
                <div className="text-[11px] font-semibold text-[#8C52FF] pt-0.5">{kpi.note}</div>
              </dl>
            </article>
          ))}
        </div>
      </div>

      {/* Separated Funnels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Funnel 1: Prima Fila Target */}
        <div className="bg-[#FFFAF0] border-2 border-[#8C52FF] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#8C52FF]" />
              <h3 className="text-lg font-black text-[#221139]">
                Funnel Obiettivo Prima Fila (Target, non dati reali)
              </h3>
            </div>
            <span className="text-[11px] font-black uppercase bg-[#C1FF72] text-[#221139] px-2.5 py-0.5 rounded">
              Scenario integrato da validare
            </span>
          </div>

          <div className="space-y-2.5">
            {primaFilaFunnelSteps.map((step, i) => (
              <div
                key={step.label}
                className="bg-white border border-[#E4D8C1] rounded-xl px-4 py-2.5 flex items-center justify-between gap-3"
              >
                <div className="text-xs sm:text-sm font-bold text-[#221139]">
                  {i + 1}. {step.label}
                </div>
                <div className="text-right shrink-0">
                  <span className="font-display text-2xl text-[#221139] tabular-nums mr-2">
                    {step.target}
                  </span>
                  <span className="text-[11px] font-bold bg-[#F2E8FF] text-[#221139] px-2 py-0.5 rounded">
                    {step.rate}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-[#221139] text-[#FFF3D6] rounded-xl p-3 text-xs font-bold flex items-center justify-between gap-2">
            <span>Contributo target 3 mesi: 200 Prima Fila + 100 ordinari</span>
            <span className="text-[#C1FF72] font-black whitespace-nowrap">= 300 nuovi clienti</span>
          </div>

          <div className="bg-[#FFF3D6] border border-[#FF751F]/40 rounded-xl p-3 text-xs text-[#221139] flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-[#FF751F] shrink-0 mt-0.5" />
            <p className="leading-snug">
              <strong>Nota metodologia («Scenario integrato da validare»):</strong> Sveva propone un tasso di
              conversione del 50%, mentre Simona usa il passaggio download → cliente al 33,3%. L&apos;iscrizione a
              Prima Fila avviene su web <em>prima</em> del download app.
            </p>
          </div>
        </div>

        {/* Funnel 2: Ordinary Funnel (Separate!) */}
        <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#FF751F]" />
              <h3 className="text-lg font-black text-[#221139]">
                Funnel Ordinario Separato (Target, non dati reali)
              </h3>
            </div>
            <span className="text-[11px] font-black uppercase bg-[#FFF3D6] border border-[#E4D8C1] text-[#221139] px-2.5 py-0.5 rounded">
              Non sommato a Prima Fila
            </span>
          </div>

          <div className="space-y-2.5">
            {ordinaryFunnelSteps.map((step, i) => (
              <div
                key={step.label}
                className="bg-white border border-[#E4D8C1] rounded-xl px-4 py-2.5 flex items-center justify-between gap-3"
              >
                <div className="text-xs sm:text-sm font-bold text-[#221139]">
                  {i + 1}. {step.label}
                </div>
                <div className="text-right shrink-0">
                  <span className="font-display text-2xl text-[#221139] tabular-nums mr-2">
                    {step.target}
                  </span>
                  <span className="text-[11px] font-bold bg-[#FFF3D6] text-[#221139] px-2 py-0.5 rounded">
                    {step.rate}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#E4D8C1] rounded-xl p-3 text-xs text-[#5F4E70] leading-snug">
            <strong className="text-[#221139]">Regola di rendicontazione:</strong> il funnel ordinario resta
            separato e <strong>non va sommato automaticamente</strong> alla campagna Prima Fila per evitare doppi
            conteggi tra lead organici e iscritti pre-lancio.
          </div>
        </div>
      </div>

      {/* Prima Fila Sources Breakdown & Expected Cost */}
      <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#8C52FF]" />
            <h3 className="text-lg font-black text-[#221139]">
              Breakdown Fonti Target Prima Fila (600 iscritti — Target di piano, non dati reali)
            </h3>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-extrabold">
            <span className="bg-[#221139] text-[#FFF3D6] px-3 py-1.5 rounded-xl">
              Costo previsto Paid: 2,33 € / iscritto
            </span>
            <span className="bg-[#C1FF72] text-[#221139] px-3 py-1.5 rounded-xl">
              Costo previsto Blended: 1,67 € / iscritto (1.000 € / 600)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {sourceTargets.map((src) => (
            <div key={src.label} className="bg-white border border-[#E4D8C1] rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#221139]">{src.label}</span>
                <span className="text-[11px] font-bold text-[#5F4E70]">{src.share}</span>
              </div>
              <div className="font-display text-3xl text-[#221139] tabular-nums">{src.target} iscritti</div>
              <div className="w-full h-2 rounded-full bg-[#FFF3D6] overflow-hidden">
                <div className={`h-full ${src.color}`} style={{ width: src.share.replace(',', '.') }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
