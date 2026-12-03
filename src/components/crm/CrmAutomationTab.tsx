import {
  BotOff,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { CrmContact, CrmModuleState, classifyContact } from '../../lib/crmModel.ts';

interface CrmAutomationTabProps {
  crm: CrmModuleState;
}

interface AutomationCardSpec {
  id: number;
  title: string;
  trigger: string;
  action: string;
  channelTiming: string;
  implementedInDemo: boolean;
  demoNote: string;
}

const MARYAM_12_CARDS: AutomationCardSpec[] = [
  {
    id: 1,
    title: '1. Benvenuto Prima Fila',
    trigger: 'Form Prima Fila inviato (01–07/03/2027)',
    action: 'Assegna stato Lead + prepara codice -50% (3,45 € solo Classic, non attivato finché non apre app)',
    channelTiming: 'Email / App simulata · Immediata (SLA notifica <= 24h)',
    implementedInDemo: true,
    demoNote: 'Dimostrata nel simulatore Eventi e nella landing Sito',
  },
  {
    id: 2,
    title: '2. Countdown prenotazione (15m / 30m Pass)',
    trigger: 'Pasto riservato al Corner',
    action: 'Emette codice ritiro al distributore refrigerato (15m standard, 30m prioritaria Pass) + indicazione Heating Station (5 microonde)',
    channelTiming: 'In-app / Push simulata · Istantanea (no attesa 24h)',
    implementedInDemo: true,
    demoNote: 'Dimostrata in AppView e in Eventi & Simulatore',
  },
  {
    id: 3,
    title: '3. Primo acquisto & conferma ritiro',
    trigger: 'Ordine pagato e ritirato al distributore',
    action: 'Promuove il contatto a Customer, marca codice Prima Fila riscattato (+1 ordine)',
    channelTiming: 'In-app · Immediata post-ritiro',
    implementedInDemo: true,
    demoNote: 'Dimostrata nel simulatore checkout e ordini',
  },
  {
    id: 4,
    title: '4. Feedback / garanzia qualità & ticket',
    trigger: 'Ritiro completato o anomalia sportello distributore',
    action: 'Apre ticket helpdesk tracciato con proposta rimborso/credito simulato',
    channelTiming: 'App + Helpdesk · Entro 24h',
    implementedInDemo: true,
    demoNote: 'Dimostrata in Deals B2B & Ticket',
  },
  {
    id: 5,
    title: '5. Drop mensile — Korean BBQ Loaded Fries',
    trigger: 'Lancio ricetta Trend del mese (8,90 €)',
    action: 'Accesso anticipato 48h ai soli titolari Pass Sessione attivo (Trend 8,90 € a parte, non incluso nei 5 crediti)',
    channelTiming: 'Push / Email · 48h prima del drop',
    implementedInDemo: true,
    demoNote: 'Dimostrata su AppView (sblocco Trend solo con Pass attivo)',
  },
  {
    id: 6,
    title: '6. Proposta Pass Sessione (3+ Classic o esami)',
    trigger: 'FIT senza Pass attivo con >= 3 Classic in 30 gg oppure >= 2 ordini serali con sessione esami <= 14 gg',
    action: 'Classifica nel segmento Loyal (>= 3 Classic) e propone carnet 29,90 € (5 Classic, 5,98 €/pasto, 30 gg, no rinnovo automatico)',
    channelTiming: 'App card / Email · Esclusi sempre titolari Pass attivi',
    implementedInDemo: true,
    demoNote: 'Dimostrata su Loyal (Luca Ferraro, Sara Galli) senza toccare chi ha Pass attivo',
  },
  {
    id: 7,
    title: '7. Ciclo Pass Sessione (no rinnovo automatico)',
    trigger: 'Acquisto carnet, promemoria giorno 20 (>= 2 crediti), -3 gg dalla scadenza, esaurimento 5/5 o scadenza 30 gg',
    action: 'Conferma benefici (30m + Trend 48h), avvisi pre-scadenza senza rinnovo automatico e invito riacquisto a fine carnet',
    channelTiming: 'In-app / Email · Nessun addebito automatico',
    implementedInDemo: true,
    demoNote: 'Dimostrata: acquisto, consumo 5/5 (Esaurito), scadenza 30 gg e riacquisto',
  },
  {
    id: 8,
    title: '8. Inattività 21 gg / perso 90 gg',
    trigger: 'Nessun ordine o apertura app per 21 gg (win-back) / 90 gg (archivio)',
    action: 'Sequenza leggera di riattivazione menu o messa in pausa comunicazioni',
    channelTiming: 'Email · Giorno 21 e giorno 90',
    implementedInDemo: false,
    demoNote: 'Progettata, non implementata',
  },
  {
    id: 9,
    title: '9. Referral "Porta un amico"',
    trigger: 'Cliente con >= 2 ordini soddisfatto del servizio',
    action: 'Genera codice invito campus per amici dello stesso ateneo',
    channelTiming: 'In-app · Post 2° acquisto',
    implementedInDemo: false,
    demoNote: 'Progettata, non implementata',
  },
  {
    id: 10,
    title: '10. Partnership campus & associazioni B2B',
    trigger: 'Deal B2B in fase Incontro / Sopralluogo',
    action: 'Checklist sopralluogo tecnico (distributore + 5 microonde) e follow-up referenti ateneo',
    channelTiming: 'CRM B2B · Cadenzato su pipeline',
    implementedInDemo: false,
    demoNote: 'Progettata, non implementata (pipeline B2B tracciata separatamente)',
  },
  {
    id: 11,
    title: '11. Sell-through / anti-spreco serale',
    trigger: 'Stock residuo > soglia a fine giornata nel distributore',
    action: 'Avviso mirato agli utenti con app attiva nei pressi del campus',
    channelTiming: 'Push localizzata · Fascia 18:30–20:00',
    implementedInDemo: false,
    demoNote: 'Progettata, non implementata',
  },
  {
    id: 12,
    title: '12. Nudge serale / pausa studio',
    trigger: 'Sessione studio serale o pre-esame in campus pilota',
    action: 'Promemoria rapido piatti dal distributore refrigerato da scaldare in ~2 minuti nei 5 microonde simultanei',
    channelTiming: 'Push · Fascia 19:30 / sessioni esame',
    implementedInDemo: false,
    demoNote: 'Progettata, non implementata',
  },
];

function evaluateCaseOutcome(contact: CrmContact | undefined, fallbackLabel: string) {
  if (!contact) {
    return {
      statusLabel: fallbackLabel,
      score: 0,
      summary: 'Contatto non trovato nella lista corrente.',
    };
  }
  const cls = classifyContact(contact);
  let score = 0;
  if (cls.isPilotCampus) score += 25;
  if (cls.isTargetAge) score += 10;
  if (cls.isTargetAttendance) score += 10;
  if (contact.iscrittoPrimaFila) score += 15;
  if (contact.contenutiVisti.length > 0) score += 10;
  if (contact.appAttivata) score += 15;
  if (contact.codiceMetaPrezzoAttivato) score += 15;

  if (!cls.isFit) {
    return {
      statusLabel: 'Attesa fuori target',
      score,
      summary: `Fuori FIT (${contact.ateneo}, ${contact.fasciaEta}, ${contact.tipoDiFrequentazione}): escluso da campagne attive nei campus pilota.`,
    };
  }
  if (contact.codiceMetaPrezzoAttivato && contact.appAttivata && contact.numeroAcquisti === 0) {
    return {
      statusLabel: 'Offerta eleggibile',
      score,
      summary: `Segmento Hungry · FIT (${contact.fasciaEta}, ${contact.tipoDiFrequentazione}) + app attiva e codice -50%: pronto per promo 3,45 € (01–07/03).`,
    };
  }
  return {
    statusLabel: 'Nurturing',
    score,
    summary: `Segmento ${cls.segment} · ${contact.lifecycleStage}: invio contenuti informativi prima dell'attivazione codice.`,
  };
}

export function CrmAutomationTab({ crm }: CrmAutomationTabProps) {
  const [mockConsents, setMockConsents] = useState({
    service: true,
    primaFilaPromo: true,
    dropNotifications: false,
  });

  const francesca = crm.contacts.find((c) => c.email === 'francesca.ricci@esempio.it');
  const marco = crm.contacts.find((c) => c.email === 'marco.rinaldi@esempio.it');
  const lorenzo = crm.contacts.find((c) => c.email === 'lorenzo.marino@esempio.it');

  const caseStudies = [
    {
      badge: 'Caso A · Nurturing',
      name: francesca ? `${francesca.firstName} ${francesca.lastName}` : 'Francesca Ricci',
      meta: francesca
        ? `${francesca.ateneo} · ${francesca.fasciaEta} · ${francesca.tipoDiFrequentazione} · ${francesca.lifecycleStage}`
        : 'Bicocca · 25-34 · Laurea · MQL',
      evalResult: evaluateCaseOutcome(francesca, 'Nurturing'),
      accentClass: 'bg-[#F2E8FF] border-[#8C52FF]',
    },
    {
      badge: 'Caso B · Offerta eleggibile',
      name: marco ? `${marco.firstName} ${marco.lastName}` : 'Marco Rinaldi',
      meta: marco
        ? `${marco.ateneo} · ${marco.fasciaEta} · ${marco.tipoDiFrequentazione} · ${marco.lifecycleStage}`
        : 'Politecnico · 18-24 · Laurea · SQL',
      evalResult: evaluateCaseOutcome(marco, 'Offerta eleggibile'),
      accentClass: 'bg-[#FFF3D6] border-[#FF751F]',
    },
    {
      badge: 'Caso C · Attesa fuori target',
      name: lorenzo ? `${lorenzo.firstName} ${lorenzo.lastName}` : 'Lorenzo Marino',
      meta: lorenzo
        ? `${lorenzo.ateneo} · ${lorenzo.fasciaEta} · ${lorenzo.tipoDiFrequentazione} · ${lorenzo.lifecycleStage}`
        : 'Bocconi · 25-34 · Laurea · Lead',
      evalResult: evaluateCaseOutcome(lorenzo, 'Attesa fuori target'),
      accentClass: 'bg-white border-[#E4D8C1]',
    },
  ];

  const demonstratedCount = MARYAM_12_CARDS.filter((c) => c.implementedInDemo).length;
  const designedOnlyCount = MARYAM_12_CARDS.length - demonstratedCount;

  return (
    <div className="space-y-7">
      {/* SLA B2C & Guardrail Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-[#221139] text-[#FFF3D6] rounded-2xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 bg-[#C1FF72] text-[#221139] text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded">
              <Zap className="w-3.5 h-3.5" /> SLA B2C &amp; Regole di Lancio
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#FFF3D6]/85">
              <BotOff className="w-3.5 h-3.5 text-[#FF751F]" /> Nessun agente IA reale · Nessun invio reale
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-white/10 rounded-xl p-3">
              <div className="font-black text-[#C1FF72]">24h · Notifica</div>
              <p className="mt-1 text-[#FFF3D6]/85">
                Entro 24h dall&apos;iscrizione Prima Fila: consegna codice -50% (ritiro in app invece immediato).
              </p>
            </div>
            <div className="bg-white/10 rounded-xl p-3">
              <div className="font-black text-[#FF751F]">48h · Promemoria</div>
              <p className="mt-1 text-[#FFF3D6]/85">
                A 48h dall&apos;attivazione codice senza ordine: singolo nudge di completamento acquisto.
              </p>
            </div>
            <div className="bg-white/10 rounded-xl p-3">
              <div className="font-black text-[#FFF3D6]">Finestra &amp; Consenso</div>
              <p className="mt-1 text-[#FFF3D6]/85">
                Promo valida <strong>01–07/03/2027</strong>. Nel mondo reale richiede consenso esplicito separato.
              </p>
            </div>
          </div>
        </div>

        {/* Separate Consents Mockup */}
        <div className="lg:col-span-5 bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-black text-[#221139] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#8C52FF]" />
              <span>Consensi separati (mockup)</span>
            </h3>
            <span className="text-[10px] font-black uppercase bg-[#F2E8FF] text-[#221139] px-2 py-0.5 rounded">
              Nessuna raccolta reale
            </span>
          </div>
          <div className="space-y-2 text-xs">
            {[
              {
                key: 'service' as const,
                label: 'Servizio & ritiro (15m / 30m Pass Sessione per codice distributore)',
              },
              {
                key: 'primaFilaPromo' as const,
                label: 'Promo Prima Fila -50% (consenso promozionale separato)',
              },
              {
                key: 'dropNotifications' as const,
                label: 'Drop mensili Trend & novità menu campus',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-3 bg-white border border-[#E4D8C1] rounded-xl px-3 py-2 cursor-pointer"
              >
                <span className="font-semibold text-[#221139]">{item.label}</span>
                <input
                  type="checkbox"
                  checked={mockConsents[item.key]}
                  onChange={(e) =>
                    setMockConsents((prev) => ({ ...prev, [item.key]: e.target.checked }))
                  }
                  className="accent-[#8C52FF] w-4 h-4 shrink-0"
                />
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Theoretical Lead Scoring + 3 Cases */}
      <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-black text-[#221139] flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-[#8C52FF]" />
              <span>Lead Scoring Teorico — 3 Casi di Studio</span>
            </h3>
            <p className="text-xs text-[#5F4E70]">
              Punteggio deterministico basato su FIT (Polimi/Bicocca + 18–34 anni + Laurea/Bootcamp), Prima Fila, contenuti, app e codice attivato. Nessun modello IA attivo.
            </p>
          </div>
          <span className="text-[11px] font-black bg-[#FFF3D6] border border-[#E4D8C1] px-2.5 py-1 rounded-lg text-[#221139]">
            Scala 0–100 · Regole trasparenti
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {caseStudies.map((cs) => (
            <div key={cs.badge} className={`rounded-2xl border-2 p-4 space-y-2 ${cs.accentClass}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider bg-[#221139] text-[#FFF3D6] px-2 py-0.5 rounded">
                  {cs.badge}
                </span>
                <span className="text-xs font-black text-[#221139] tabular-nums">
                  Score: {cs.evalResult.score}/100
                </span>
              </div>
              <div className="font-black text-base text-[#221139]">{cs.name}</div>
              <div className="text-[11px] font-semibold text-[#5F4E70]">{cs.meta}</div>
              <div className="text-xs font-extrabold text-[#8C52FF]">
                Esito: {cs.evalResult.statusLabel}
              </div>
              <p className="text-xs text-[#221139]/85 leading-relaxed">{cs.evalResult.summary}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 12 Maryam Automation Cards */}
      <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-black text-[#221139] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#FF751F]" />
              <span>Catalogo 12 Automazioni (Schede di Maryam)</span>
            </h3>
            <p className="text-xs text-[#5F4E70]">
              Distinzione trasparente tra flussi dimostrati nella demo locale ({demonstratedCount}) e flussi solo progettati ({designedOnlyCount}).
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px] font-black">
            <span className="inline-flex items-center gap-1 bg-[#C1FF72] text-[#221139] px-2.5 py-1 rounded-lg">
              <CheckCircle2 className="w-3.5 h-3.5" /> {demonstratedCount} Dimostrate (simulate)
            </span>
            <span className="inline-flex items-center gap-1 bg-white border border-[#E4D8C1] text-[#5F4E70] px-2.5 py-1 rounded-lg">
              <Clock className="w-3.5 h-3.5" /> {designedOnlyCount} Progettate, non implementate
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {MARYAM_12_CARDS.map((card) => (
            <article
              key={card.id}
              className={`rounded-xl border p-4 space-y-2 ${
                card.implementedInDemo
                  ? 'bg-white border-[#8C52FF]/40'
                  : 'bg-white/70 border-[#E4D8C1]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-extrabold text-sm text-[#221139]">{card.title}</h4>
                <span
                  className={`shrink-0 text-[10px] font-black px-2 py-0.5 rounded ${
                    card.implementedInDemo
                      ? 'bg-[#C1FF72] text-[#221139]'
                      : 'bg-[#FFF3D6] text-[#5F4E70] border border-[#E4D8C1]'
                  }`}
                >
                  {card.implementedInDemo ? 'Dimostrata (simulata)' : 'Progettata, non implementata'}
                </span>
              </div>
              <div className="text-xs text-[#5F4E70]">
                <strong className="text-[#221139]">Trigger:</strong> {card.trigger}
              </div>
              <div className="text-xs text-[#5F4E70]">
                <strong className="text-[#221139]">Azione:</strong> {card.action}
              </div>
              <div className="text-[11px] text-[#5F4E70] pt-1 border-t border-[#E4D8C1]/60 flex flex-col gap-0.5">
                <span>{card.channelTiming}</span>
                <span className="font-bold text-[#8C52FF]">{card.demoNote}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
