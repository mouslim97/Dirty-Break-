import {
  Activity,
  BarChart3,
  Briefcase,
  Download,
  RotateCcw,
  ShieldAlert,
  Users,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  AgeBracket,
  AttendanceType,
  CrmModuleState,
  DealStage,
  SupportTicket,
  buildContactsCsv,
  buildCrmSimEventsCsv,
  computeCrmSummary,
  formatItalianDate,
  moveB2BDeal,
  openSupportTicket,
  resolveSupportTicket,
  simulateContactAppActivated,
  simulateContactContentViewed,
  simulateContactMealReservation,
  simulateContactOrderPaidAndCollected,
  simulateContactPassSessioneExpired,
  simulateContactPassSessionePurchase,
  simulateContactPromoActivated,
  simulateContactReservationExpired,
  simulateOrderRefund,
  simulatePrimaFilaSignup,
} from '../lib/crmModel.ts';
import { DemoState } from '../lib/dirtyBreakLogic.ts';
import { CrmAutomationTab } from './crm/CrmAutomationTab.tsx';
import { CrmContactsTab } from './crm/CrmContactsTab.tsx';
import { CrmDashboardTab } from './crm/CrmDashboardTab.tsx';
import { CrmDealsTicketsTab } from './crm/CrmDealsTicketsTab.tsx';
import { CrmEventsTab } from './crm/CrmEventsTab.tsx';

export type CrmSubTab = 'dashboard' | 'contacts' | 'events' | 'deals' | 'automation';

interface CrmViewProps {
  state: DemoState;
  onUpdateCrm: (updater: (prev: CrmModuleState) => CrmModuleState) => void;
  onResetDemo: () => void;
}

function downloadCsvFile(csv: string, filename: string) {
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function CrmView({ state, onUpdateCrm, onResetDemo }: CrmViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<CrmSubTab>('dashboard');
  const [selectedContactId, setSelectedContactId] = useState<string>(
    () => state.crm.contacts[0]?.id ?? 'luca.ferraro@esempio.it',
  );
  const [confirmingReset, setConfirmingReset] = useState(false);

  const crm = state.crm;
  const summary = useMemo(() => computeCrmSummary(crm.contacts), [crm.contacts]);

  const handleSelectContactForSimulation = (contactId: string) => {
    setSelectedContactId(contactId);
    setActiveSubTab('events');
  };

  const handleSimulateSignup = (input: {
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
  }) => {
    const normalizedEmail = input.email.trim().toLowerCase();
    const wasDeduplicated = crm.contacts.some(
      (c) => c.id === normalizedEmail || c.email === normalizedEmail,
    );
    onUpdateCrm((prev) => simulatePrimaFilaSignup(prev, input).crm);
    setSelectedContactId(normalizedEmail);
    return { deduplicated: wasDeduplicated };
  };

  const handleReserveMeal = (
    contactId: string,
    dish: { id: string; name: string; isTrend: boolean },
  ): string | undefined => {
    const precheck = simulateContactMealReservation(crm, contactId, dish, Date.now());
    if (precheck.error) {
      return precheck.error;
    }
    onUpdateCrm((prev) => simulateContactMealReservation(prev, contactId, dish, Date.now()).crm);
    return undefined;
  };

  const handleMoveDeal = (dealId: string, stage: DealStage, note?: string) => {
    onUpdateCrm((prev) => moveB2BDeal(prev, dealId, stage, note));
  };

  const handleOpenTicket = (input: {
    subject: string;
    description: string;
    campus: string;
    contactId: string;
    category: SupportTicket['category'];
  }) => {
    onUpdateCrm((prev) => openSupportTicket(prev, input));
  };

  const handleResolveTicket = (ticketId: string, resolutionNote: string) => {
    onUpdateCrm((prev) => resolveSupportTicket(prev, ticketId, resolutionNote));
  };

  const tabs: { id: CrmSubTab; label: string; icon: typeof BarChart3 }[] = [
    { id: 'dashboard', label: 'Dashboard KPI', icon: BarChart3 },
    { id: 'contacts', label: `Contatti (${summary.totalContacts})`, icon: Users },
    { id: 'events', label: 'Eventi & Simulatore', icon: Activity },
    { id: 'deals', label: 'Deals B2B & Ticket', icon: Briefcase },
    { id: 'automation', label: 'Automation', icon: Zap },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-10 space-y-6">
      {/* Permanent Disclaimer Banner */}
      <div
        role="status"
        className="bg-[#221139] text-[#FFF3D6] border-2 border-[#8C52FF] rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
      >
        <div className="flex items-center gap-2.5 text-xs sm:text-sm font-black tracking-wide">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#C1FF72] shrink-0" />
          <span>CRM DEMO — dati simulati, non collegato a HubSpot</span>
        </div>
        <div className="text-[11px] sm:text-xs text-[#FFF3D6]/85 font-semibold">
          Snapshot CSV: <strong>31/03/2027</strong> · Data simulatore:{' '}
          <strong className="text-[#C1FF72]">{formatItalianDate(crm.demoDate)}</strong> · Nessun invio reale
        </div>
      </div>

      {/* Header & Top Action Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-block bg-[#FF751F] text-[#221139] text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded">
            Dirty Break · CRM &amp; Lifecycle Workspace
          </span>
          <h2 className="font-display text-4xl sm:text-5xl text-[#221139] leading-none">
            DAL CONTATTO ALLA FEDELTÀ.
          </h2>
          <p className="text-xs sm:text-sm text-[#5F4E70] max-w-2xl">
            Stato locale sincronizzato (schema v{crm.schemaVersion}): 20 contatti CSV fittizi + interazioni reali dal
            sito, dall&apos;app e dal simulatore eventi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => downloadCsvFile(buildContactsCsv(crm.contacts), 'dirty-break-contatti-demo.csv')}
            className="inline-flex items-center gap-1.5 border-2 border-[#221139] text-[#221139] font-extrabold text-xs px-3.5 py-2 rounded-xl hover:bg-[#221139]/5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV Contatti</span>
          </button>

          <button
            type="button"
            onClick={() => downloadCsvFile(buildCrmSimEventsCsv(crm.events), 'dirty-break-eventi-crm-demo.csv')}
            className="inline-flex items-center gap-1.5 border-2 border-[#221139] text-[#221139] font-extrabold text-xs px-3.5 py-2 rounded-xl hover:bg-[#221139]/5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV Eventi</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="inline-flex items-center gap-1.5 bg-[#221139] text-[#FFF3D6] font-extrabold text-xs px-3.5 py-2 rounded-xl cursor-pointer hover:bg-[#30124D]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Azzera demo</span>
          </button>
        </div>
      </div>

      {/* Inline Accessible Reset Confirmation (no window.confirm) */}
      {confirmingReset && (
        <div
          role="alertdialog"
          aria-label="Conferma ripristino stato demo"
          className="bg-[#FFF3D6] border-2 border-[#FF751F] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#221139]">
            <ShieldAlert className="w-5 h-5 text-[#FF751F] shrink-0 mt-0.5" />
            <div>
              <div className="font-black">Confermi il ripristino dei dati demo iniziali?</div>
              <div className="text-[#5F4E70]">
                Verranno ripristinati i 20 contatti CSV, 5 Customer, 23 ordini, Deals e Ticket allo stato iniziale.
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmingReset(false)}
              className="px-3.5 py-2 rounded-xl border border-[#221139]/30 text-xs font-extrabold text-[#221139] bg-white cursor-pointer"
            >
              Annulla
            </button>
            <button
              type="button"
              onClick={() => {
                onResetDemo();
                setSelectedContactId('luca.ferraro@esempio.it');
                setConfirmingReset(false);
              }}
              className="px-3.5 py-2 rounded-xl bg-[#FF751F] text-[#221139] text-xs font-black cursor-pointer"
            >
              Conferma reset (20 / 5 / 23)
            </button>
          </div>
        </div>
      )}

      {/* Live Quick Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-xl px-3.5 py-2.5">
          <div className="text-[10px] font-black uppercase tracking-wider text-[#5F4E70]">Contatti totali</div>
          <div className="font-display text-3xl text-[#221139] tabular-nums" data-testid="crm-total-contacts">
            {summary.totalContacts}
          </div>
          <div className="text-[10px] text-[#5F4E70]">Esclusi {summary.internalContacts} interni nei KPI</div>
        </div>
        <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-xl px-3.5 py-2.5">
          <div className="text-[10px] font-black uppercase tracking-wider text-[#5F4E70]">Campus pilota</div>
          <div className="font-display text-3xl text-[#221139] tabular-nums" data-testid="crm-pilot-campus">
            {summary.pilotCampusCount}
          </div>
          <div className="text-[10px] text-[#5F4E70]">Polimi Leonardo + Bicocca</div>
        </div>
        <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-xl px-3.5 py-2.5">
          <div className="text-[10px] font-black uppercase tracking-wider text-[#5F4E70]">Customer</div>
          <div className="font-display text-3xl text-[#221139] tabular-nums" data-testid="crm-customer-count">
            {summary.customerCount}
          </div>
          <div className="text-[10px] text-[#5F4E70]">SQL: {summary.lifecycleCounts['Sales Qualified Lead']} · MQL: {summary.lifecycleCounts['Marketing Qualified Lead']}</div>
        </div>
        <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-xl px-3.5 py-2.5">
          <div className="text-[10px] font-black uppercase tracking-wider text-[#5F4E70]">Ordini validi</div>
          <div className="font-display text-3xl text-[#221139] tabular-nums" data-testid="crm-valid-orders">
            {summary.totalValidOrders}
          </div>
          <div className="text-[10px] text-[#5F4E70]">Rimborsi/annullati esclusi</div>
        </div>
        <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-xl px-3.5 py-2.5">
          <div className="text-[10px] font-black uppercase tracking-wider text-[#5F4E70]">Segmenti FIT</div>
          <div className="text-xs font-black text-[#221139] mt-1 tabular-nums">
            {summary.segmentCounts.curious} Curious · {summary.segmentCounts.hungry} Hungry · {summary.segmentCounts.loyal} Loyal
          </div>
          <div className="text-[10px] text-[#5F4E70] mt-0.5">
            Titolari Pass: {summary.segmentCounts.activePassHolders} · Lead: {summary.lifecycleCounts.Lead}
          </div>
        </div>
        <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-xl px-3.5 py-2.5">
          <div className="text-[10px] font-black uppercase tracking-wider text-[#5F4E70]">Pass Sessione attivi</div>
          <div className="font-display text-3xl text-[#8C52FF] tabular-nums">{summary.activePassSessioneCount}</div>
          <div className="text-[10px] text-[#5F4E70]">29,90 € · 5 Classic · 30 gg</div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <nav aria-label="Sezioni CRM Demo" className="flex flex-wrap gap-2 border-b border-[#E4D8C1] pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#221139] text-[#FFF3D6]'
                  : 'bg-[#FFFAF0] text-[#221139] border border-[#E4D8C1] hover:border-[#8C52FF]'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-[#C1FF72]' : 'text-[#8C52FF]'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Active Tab Content */}
      {activeSubTab === 'dashboard' && <CrmDashboardTab crm={crm} summary={summary} />}

      {activeSubTab === 'contacts' && (
        <CrmContactsTab
          contacts={crm.contacts}
          summary={summary}
          onSelectForSimulation={handleSelectContactForSimulation}
        />
      )}

      {activeSubTab === 'events' && (
        <CrmEventsTab
          crm={crm}
          selectedContactId={selectedContactId}
          onSelectContactId={setSelectedContactId}
          onChangeDemoDate={(iso) =>
            onUpdateCrm((prev) => ({
              ...prev,
              demoDate: iso,
            }))
          }
          onSimulateSignup={handleSimulateSignup}
          onSimulateContentViewed={(contactId, label) =>
            onUpdateCrm((prev) => simulateContactContentViewed(prev, contactId, label))
          }
          onSimulateAppActivated={(contactId) =>
            onUpdateCrm((prev) => simulateContactAppActivated(prev, contactId))
          }
          onSimulatePromoActivated={(contactId) =>
            onUpdateCrm((prev) => simulateContactPromoActivated(prev, contactId))
          }
          onSimulateReserve={handleReserveMeal}
          onSimulateExpireReservation={(contactId) =>
            onUpdateCrm((prev) => simulateContactReservationExpired(prev, contactId))
          }
          onSimulateOrderPaid={(contactId, dish) =>
            onUpdateCrm((prev) => simulateContactOrderPaidAndCollected(prev, contactId, dish).crm)
          }
          onSimulateRefundOrder={(orderId) =>
            onUpdateCrm((prev) => simulateOrderRefund(prev, orderId))
          }
          onSimulatePurchasePass={(contactId) =>
            onUpdateCrm((prev) => simulateContactPassSessionePurchase(prev, contactId))
          }
          onSimulateExpirePass={(contactId) =>
            onUpdateCrm((prev) => simulateContactPassSessioneExpired(prev, contactId))
          }
        />
      )}

      {activeSubTab === 'deals' && (
        <CrmDealsTicketsTab
          crm={crm}
          onMoveDeal={handleMoveDeal}
          onOpenTicket={handleOpenTicket}
          onResolveTicket={handleResolveTicket}
        />
      )}

      {activeSubTab === 'automation' && <CrmAutomationTab crm={crm} />}
    </section>
  );
}
