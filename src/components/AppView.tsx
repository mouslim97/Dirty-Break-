import {
  Bell,
  CheckCircle2,
  Clock,
  CreditCard,
  Flame,
  History,
  Lock,
  MapPin,
  RotateCcw,
  ShieldAlert,
  Ticket,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import { useState } from 'react';
import {
  CampusId,
  CLASSIC_DISHES,
  DIETARY_LABELS,
  DietaryFilter,
  Dish,
  FILTER_OPTIONS,
  TREND_DISH,
} from '../data/menuData.ts';
import { formatItalianDate, PASS_SESSIONE_CREDITS } from '../lib/crmModel.ts';
import {
  DemoState,
  filterDishes,
  formatCountdown,
  formatEuro,
  getDishPricing,
  getDishStock,
  getReservationMinutes,
} from '../lib/dirtyBreakLogic.ts';
import { MainView } from './Navbar.tsx';

export type AppTab = 'menu' | 'order' | 'history' | 'pass' | 'notifications' | 'profile';

interface AppViewProps {
  state: DemoState;
  activeTab: AppTab;
  now: number;
  onChangeTab: (tab: AppTab) => void;
  onChooseCampus: (campus: CampusId) => void;
  onOpenDish: (dish: Dish) => void;
  onConfirmPickup: () => void;
  onCancelReservation: () => void;
  onActivatePass: () => void;
  onExpirePass: () => void;
  onRestock: () => void;
  onMarkAllRead: () => void;
  onNavigateView: (view: MainView, anchor?: string) => void;
  onResetDemo: () => void;
}

const QR_CELLS = Array.from({ length: 81 }, (_, idx) => {
  const row = Math.floor(idx / 9);
  const col = idx % 9;
  const corner =
    (row < 3 && col < 3) || (row < 3 && col > 5) || (row > 5 && col < 3);
  if (corner) {
    return !((row === 1 && col === 1) || (row === 1 && col === 7) || (row === 7 && col === 1));
  }
  return (idx * 7 + row * 3) % 2 === 0;
});

export function AppView({
  state,
  activeTab,
  now,
  onChangeTab,
  onChooseCampus,
  onOpenDish,
  onConfirmPickup,
  onCancelReservation,
  onActivatePass,
  onExpirePass,
  onRestock,
  onMarkAllRead,
  onNavigateView,
  onResetDemo,
}: AppViewProps) {
  const [appFilter, setAppFilter] = useState<DietaryFilter>('all');
  const [simPaymentChoice, setSimPaymentChoice] = useState<'apple_pay' | 'carta_studente' | 'satispay_demo'>(
    'apple_pay'
  );

  const visibleClassicDishes = filterDishes(CLASSIC_DISHES, appFilter);
  const hasActiveOrder = state.order?.status === 'riservato';
  const unreadCount = state.notifications.filter((n) => !n.read).length;
  const trendPricing = getDishPricing(state, TREND_DISH);
  const trendStock = getDishStock(state, TREND_DISH.id);
  const reservationMinutes = getReservationMinutes(state);
  const isPassActive = state.pass && state.passStatus === 'Attivo';

  const tabs: { id: AppTab; label: string; icon: typeof UtensilsCrossed; badge?: string | number }[] = [
    { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
    {
      id: 'order',
      label: 'Il mio ordine',
      icon: Clock,
      badge: hasActiveOrder ? formatCountdown(state.order!.expiry, now) : undefined,
    },
    {
      id: 'history',
      label: 'Storico',
      icon: History,
      badge: state.orderHistory.length > 0 ? state.orderHistory.length : undefined,
    },
    {
      id: 'pass',
      label: 'Pass Sessione',
      icon: Ticket,
      badge: isPassActive ? `${state.credits}/${PASS_SESSIONE_CREDITS}` : undefined,
    },
    {
      id: 'notifications',
      label: 'Notifiche',
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    { id: 'profile', label: 'Profilo', icon: User },
  ];

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-7 sm:py-9 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
      {/* MAIN APP COLUMN */}
      <div className="lg:col-span-8 min-w-0 space-y-5">
        {/* App Banner Header */}
        <div className="bg-gradient-to-r from-[#30124D] via-[#4C1C79] to-[#8C52FF] text-[#FFF3D6] rounded-[24px] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-2 border-[#221139]">
          <div>
            <span className="inline-block bg-[#C1FF72] text-[#221139] text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded mb-2">
              App dimostrativa
            </span>
            <h2 className="font-display text-4xl sm:text-5xl leading-none">HEY, HUNGRY?</h2>
            <p className="text-sm text-[#FFF3D6]/90 mt-1">
              {state.campus} • Disponibilità simulata al distributore refrigerato
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs font-bold">
            {state.lead && !state.primaFilaRedeemed && (
              <div className="bg-[#C1FF72] text-[#221139] px-3 py-1.5 rounded-lg">
                Prima Fila attiva: -50% (3,45 €)
              </div>
            )}
            {isPassActive && (
              <div className="bg-[#FF751F] text-[#221139] px-3 py-1.5 rounded-lg tabular-nums">
                Pass Sessione: {state.credits}/5 · Riserva 30m
              </div>
            )}
          </div>
        </div>

        {/* App Tabs */}
        <nav className="flex flex-wrap gap-1.5" aria-label="Sezioni app interattiva">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#221139] text-[#FFF3D6] border-[#221139]'
                    : 'bg-[#FFFAF0] text-[#221139] border-[#E4D8C1] hover:border-[#8C52FF]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{t.label}</span>
                {t.badge !== undefined && (
                  <span
                    className={`text-[11px] font-black px-1.5 py-0.5 rounded tabular-nums ${
                      active ? 'bg-[#C1FF72] text-[#221139]' : 'bg-[#FF751F]/25 text-[#221139]'
                    }`}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* TAB: MENU */}
        {activeTab === 'menu' && (
          <section className="space-y-5">
            <div className="flex items-start gap-2.5 bg-[#F2E8FF] border border-[#D5B9FF] rounded-xl p-3.5 text-xs sm:text-sm text-[#221139]">
              <ShieldAlert className="w-4 h-4 text-[#8C52FF] shrink-0 mt-0.5" />
              <p>
                Disponibilità simulata al distributore refrigerato (poi riscaldi il piatto in uno dei 5 microonde della
                Heating Station). Le categorie alimentari sono requisiti previsti, non certificazioni.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filtra il menu dell’app">
                {FILTER_OPTIONS.map((opt) => {
                  const active = appFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setAppFilter(opt.id)}
                      className={`px-3.5 py-2 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#C1FF72] border-[#6F9C38] text-[#221139]'
                          : 'bg-[#FFFAF0] border-[#E4D8C1] text-[#221139] hover:border-[#8C52FF]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-[#5F4E70]">
                Filtri basati su <strong>requisiti previsti</strong> (nessuna caratteristica ancora verificata con il produttore).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {visibleClassicDishes.map((dish) => {
                const pricing = getDishPricing(state, dish);
                const stock = getDishStock(state, dish.id);
                return (
                  <article
                    key={dish.id}
                    className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl overflow-hidden flex flex-col hover:border-[#8C52FF] transition-colors"
                  >
                    <div className="relative">
                      <img
                        src={dish.img}
                        alt={`Illustrazione del piatto ${dish.name}`}
                        className="w-full aspect-[16/10] object-cover"
                      />
                      <span
                        className={`absolute top-2.5 right-2.5 text-[11px] font-extrabold px-2.5 py-1 rounded-md tabular-nums ${
                          stock === 0
                            ? 'bg-red-600 text-white'
                            : stock <= 2
                            ? 'bg-[#FF751F] text-[#221139]'
                            : 'bg-[#221139]/90 text-[#FFF3D6]'
                        }`}
                      >
                        {stock > 0 ? `Disponibili: ${stock}` : 'Esaurito'}
                      </span>
                    </div>

                    <div className="p-4 flex-1 flex flex-col">
                      <h3 className="text-base sm:text-lg font-extrabold text-[#221139] mb-1.5">{dish.name}</h3>

                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {dish.tags.map((t) => (
                          <span
                            key={t}
                            className={`text-[11px] font-extrabold px-2 py-0.5 rounded ${
                              t === 'halal'
                                ? 'bg-[#C1FF72] text-[#221139]'
                                : t === 'gf'
                                ? 'bg-[#FFDFAE] text-[#221139]'
                                : 'bg-[#E8D9FF] text-[#221139]'
                            }`}
                          >
                            {DIETARY_LABELS[t]}
                          </span>
                        ))}
                      </div>

                      <p className="text-xs sm:text-sm text-[#5F4E70] mb-4 flex-1">{dish.desc}</p>

                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E4D8C1]">
                        <div>
                          {pricing.usedPrimaFilaPromo && (
                            <span className="text-xs line-through text-[#5F4E70] mr-1.5 tabular-nums">6,90 €</span>
                          )}
                          <span className="font-black text-base sm:text-lg text-[#221139] tabular-nums">
                            {pricing.usedCredit
                              ? '1 credito Pass'
                              : pricing.usedPrimaFilaPromo
                              ? '3,45 €'
                              : formatEuro(dish.price)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenDish(dish)}
                          className="bg-[#FF751F] text-[#221139] font-extrabold text-xs sm:text-sm px-4 py-2 rounded-xl shadow-[0_2px_0_#C04A07] hover:-translate-y-0.5 transition-transform cursor-pointer"
                        >
                          Scegli →
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Trend Drop Card in App */}
            <div className="bg-[#30124D] text-[#FFF3D6] rounded-2xl p-5 border-2 border-[#221139] flex flex-col sm:flex-row gap-4 items-center">
              <img
                src={TREND_DISH.img}
                alt={TREND_DISH.name}
                className="w-full sm:w-40 aspect-[16/10] object-cover rounded-xl border border-white/15 shrink-0"
              />
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="bg-[#C1FF72] text-[#221139] text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded">
                    Trend · 8,90 €
                  </span>
                  <span className="text-xs font-bold text-[#FFF3D6]/80 tabular-nums">
                    Stock simulato: {trendStock}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold">{TREND_DISH.name}</h3>
                <p className="text-xs sm:text-sm text-[#FFF3D6]/85">
                  {trendPricing.trendLocked
                    ? 'Ricetta mensile ispirata ai social. Acquista Pass Sessione (29,90 €) per sbloccare l’accesso anticipato di 48 ore (piatto Trend acquistabile a 8,90 €).'
                    : 'Accesso anticipato 48 ore sbloccato grazie al tuo Pass Sessione! Non incluso nei 5 crediti Classic: acquistabile a 8,90 €.'}
                </p>
                <div className="pt-1 flex flex-wrap gap-2">
                  {trendPricing.trendLocked ? (
                    <button
                      type="button"
                      onClick={() => onChangeTab('pass')}
                      className="inline-flex items-center gap-1.5 bg-[#C1FF72] text-[#221139] font-extrabold text-xs px-4 py-2 rounded-xl cursor-pointer"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Sblocca con Pass Sessione</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenDish(TREND_DISH)}
                      className="inline-flex items-center gap-1.5 bg-[#FF751F] text-[#221139] font-extrabold text-xs px-4 py-2 rounded-xl shadow-[0_2px_0_#C04A07] cursor-pointer"
                    >
                      <Flame className="w-3.5 h-3.5" />
                      <span>Prenota Trend (8,90 €) →</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* TAB: IL MIO ORDINE */}
        {activeTab === 'order' && (
          <section className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-6 space-y-5">
            {!state.order ? (
              <div className="text-center py-6 space-y-3">
                <UtensilsCrossed className="w-10 h-10 text-[#8C52FF] mx-auto" />
                <h3 className="text-xl font-extrabold text-[#221139]">Nessuna prenotazione attiva</h3>
                <p className="text-sm text-[#5F4E70] max-w-md mx-auto">
                  Scegli un piatto dal menu per bloccarlo nel distributore refrigerato del tuo campus (
                  {reservationMinutes} minuti{reservationMinutes === 30 ? ' prioritari con Pass Sessione' : ''}).
                </p>
                <button
                  type="button"
                  onClick={() => onChangeTab('menu')}
                  className="inline-flex items-center gap-2 bg-[#FF751F] text-[#221139] font-extrabold text-sm px-5 py-3 rounded-xl shadow-[0_3px_0_#C04A07] cursor-pointer"
                >
                  Vai al menu
                </button>
              </div>
            ) : state.order.status === 'riservato' ? (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="bg-[#C1FF72] text-[#221139] text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded">
                    Prenotazione attiva · {state.order.reservationMinutes} min
                    {state.order.reservationMinutes === 30 ? ' (Prioritaria)' : ''}
                  </span>
                  <span className="text-xs font-bold text-[#5F4E70] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#FF751F]" /> {state.order.campus}
                  </span>
                </div>

                <div>
                  <h3 className="text-2xl font-black text-[#221139]">{state.order.name}</h3>
                  <p className="text-sm text-[#5F4E70]">
                    Importo simulato:{' '}
                    <strong className="text-[#221139] tabular-nums">
                      {state.order.usedCredit ? '1 credito Pass Sessione' : formatEuro(state.order.price)}
                    </strong>
                    {state.order.usedPrimaFilaPromo && ' (Sconto Prima Fila -50% applicato)'}
                  </p>
                </div>

                {/* Countdown & Ticket */}
                <div className="border-2 border-dashed border-[#8C52FF] bg-[#FFF3D6]/50 rounded-2xl p-6 text-center space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#5F4E70]">Tempo rimanente</div>
                  <div
                    id="countdown"
                    className="font-display text-6xl text-[#221139] leading-none tabular-nums"
                  >
                    {formatCountdown(state.order.expiry, now)}
                  </div>

                  {/* Stylized QR */}
                  <div className="flex justify-center py-1" aria-hidden="true">
                    <div className="db-qr-grid bg-white p-2 rounded-lg border border-[#E4D8C1]">
                      {QR_CELLS.map((filled, idx) => (
                        <span
                          key={idx}
                          className={`block w-2 h-2 ${filled ? 'bg-[#221139]' : 'bg-transparent'}`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="text-2xl font-black tracking-[0.18em] text-[#221139] tabular-nums">
                    {state.order.pickupCode}
                  </div>
                  <p className="text-xs text-[#5F4E70]">
                    Codice di ritiro dimostrativo, non valido su distributori reali
                  </p>
                </div>

                {!state.order.usedCredit && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#5F4E70] flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5" /> Metodo di pagamento simulato
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {[
                        { id: 'apple_pay', label: 'Apple / Google Pay (Sim.)' },
                        { id: 'carta_studente', label: 'Carta / Bancomat (Sim.)' },
                        { id: 'satispay_demo', label: 'Wallet Campus (Sim.)' },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setSimPaymentChoice(m.id as typeof simPaymentChoice)}
                          className={`px-3 py-2 rounded-xl text-xs font-bold border text-left cursor-pointer ${
                            simPaymentChoice === m.id
                              ? 'bg-[#221139] text-[#FFF3D6] border-[#221139]'
                              : 'bg-white text-[#221139] border-[#E4D8C1]'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="bg-[#F2E8FF] border border-[#D5B9FF] rounded-xl p-3.5 text-xs text-[#221139]">
                  Il prossimo pulsante simula pagamento (se dovuto) e ritiro dal distributore refrigerato. Subito dopo
                  potrai riscaldare il pasto in uno dei <strong>5 microonde della Heating Station</strong>. Nessun
                  addebito reale.
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={onConfirmPickup}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-[#FF751F] text-[#221139] font-extrabold text-sm px-6 py-3.5 rounded-xl shadow-[0_3px_0_#C04A07] cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Simula pagamento e ritiro</span>
                  </button>
                  <button
                    type="button"
                    onClick={onCancelReservation}
                    className="inline-flex items-center justify-center border-2 border-[#221139] text-[#221139] font-bold text-sm px-5 py-3.5 rounded-xl hover:bg-[#221139]/5 cursor-pointer"
                  >
                    Annulla prenotazione
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <span
                  className={`inline-block text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded ${
                    state.order.status === 'ritirato'
                      ? 'bg-[#C1FF72] text-[#221139]'
                      : 'bg-[#E4D8C1] text-[#221139]'
                  }`}
                >
                  {state.order.status === 'ritirato'
                    ? 'Ritiro completato'
                    : state.order.status === 'scaduto'
                    ? 'Prenotazione scaduta'
                    : 'Prenotazione annullata'}
                </span>
                <h3 className="text-2xl font-black text-[#221139]">{state.order.name}</h3>
                <p className="text-sm text-[#5F4E70]">
                  {state.order.status === 'ritirato'
                    ? `Ritiro confermato (${state.order.pickupCode}) dal distributore refrigerato presso ${state.order.campus}. Ora riscalda il pasto in uno dei 5 microonde della Heating Station e goditi la tua pausa! L’ordine è salvato nello Storico e nel CRM demo.`
                    : 'La prenotazione non è più attiva. La porzione è tornata disponibile nel distributore simulato.'}
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onChangeTab('menu')}
                    className="bg-[#FF751F] text-[#221139] font-extrabold text-sm px-5 py-3 rounded-xl shadow-[0_3px_0_#C04A07] cursor-pointer"
                  >
                    Torna al menu
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeTab('pass')}
                    className="bg-[#C1FF72] text-[#221139] font-extrabold text-sm px-5 py-3 rounded-xl shadow-[0_3px_0_#83AD4C] cursor-pointer"
                  >
                    Scopri Pass Sessione
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* TAB: STORICO ORDINI */}
        {activeTab === 'history' && (
          <section className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-black text-[#221139]">Storico degli ordini (Demo)</h3>
                <p className="text-xs sm:text-sm text-[#5F4E70]">
                  Tutti i pasti ritirati, annullati o scaduti durante la simulazione.
                </p>
              </div>
              <span className="text-xs font-extrabold bg-[#FFF3D6] border border-[#E4D8C1] px-2.5 py-1 rounded-lg tabular-nums">
                {state.orderHistory.length} ordini
              </span>
            </div>

            {state.orderHistory.length === 0 ? (
              <div className="text-center py-8 space-y-3 border border-dashed border-[#E4D8C1] rounded-xl">
                <p className="text-sm text-[#5F4E70]">Nessun ordine completato o annullato finora.</p>
                <button
                  type="button"
                  onClick={() => onChangeTab('menu')}
                  className="bg-[#FF751F] text-[#221139] font-extrabold text-xs px-4 py-2 rounded-xl cursor-pointer"
                >
                  Ordina il tuo primo pasto
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {state.orderHistory.map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-white border border-[#E4D8C1] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[11px] font-black uppercase px-2 py-0.5 rounded ${
                            ord.status === 'ritirato'
                              ? 'bg-[#C1FF72] text-[#221139]'
                              : ord.status === 'annullato'
                              ? 'bg-[#E4D8C1] text-[#221139]'
                              : 'bg-red-100 text-red-900'
                          }`}
                        >
                          {ord.status}
                        </span>
                        <span className="text-xs font-bold text-[#8C52FF] tabular-nums">{ord.pickupCode}</span>
                        <span className="text-xs text-[#5F4E70] tabular-nums">
                          {new Date(ord.completedAt ?? ord.createdAt).toLocaleTimeString('it-IT', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <div className="font-extrabold text-[#221139]">{ord.name}</div>
                      <div className="text-xs text-[#5F4E70]">{ord.campus}</div>
                    </div>

                    <div className="text-right font-black text-base text-[#221139] tabular-nums">
                      {ord.usedCredit ? '1 credito Pass Sessione' : formatEuro(ord.price)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB: PASS SESSIONE */}
        {activeTab === 'pass' && (
          <section className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-6 space-y-5">
            {isPassActive ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-block bg-[#C1FF72] text-[#221139] text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded">
                    Pass Sessione attivo · Carnet 30 giorni
                  </span>
                  <span className="text-xs font-bold text-[#5F4E70]">
                    Scadenza: <strong>{formatItalianDate(state.passExpiresAt)}</strong> (nessun rinnovo automatico)
                  </span>
                </div>

                <div>
                  <div className="font-display text-5xl sm:text-6xl text-[#221139] leading-none tabular-nums">
                    {state.credits} / {PASS_SESSIONE_CREDITS}
                  </div>
                  <p className="text-sm font-semibold text-[#5F4E70] mt-1">
                    Crediti Classic ancora disponibili nei 30 giorni di validità (5,98 € equiv./pasto)
                  </p>
                </div>

                <div className="h-3.5 bg-[#E4D8C1] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#8C52FF] transition-all duration-300"
                    style={{ width: `${(state.credits / PASS_SESSIONE_CREDITS) * 100}%` }}
                  />
                </div>

                <div className="bg-[#F2E8FF] border border-[#D5B9FF] rounded-xl p-4 text-sm text-[#221139] space-y-1">
                  <div>
                    <strong>Benefici attivi:</strong> prenotazione prioritaria di <strong>30 minuti</strong> (invece di
                    15 min) e accesso anticipato <strong>48 ore</strong> al Trend del mese (acquistabile a 8,90 €).
                  </div>
                  <div className="text-xs text-[#5F4E70]">
                    Carnet prepagato senza rinnovo automatico: riceverai un promemoria prima della scadenza dei crediti
                    residui.
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onChangeTab('menu')}
                    className="bg-[#FF751F] text-[#221139] font-extrabold text-sm px-5 py-3 rounded-xl shadow-[0_3px_0_#C04A07] cursor-pointer"
                  >
                    Usa un credito nel menu
                  </button>
                  <button
                    type="button"
                    onClick={onExpirePass}
                    className="border-2 border-[#221139] text-[#221139] font-bold text-sm px-5 py-3 rounded-xl hover:bg-[#221139]/5 cursor-pointer"
                  >
                    Simula scadenza 30 gg
                  </button>
                </div>
              </>
            ) : (
              <>
                <span
                  className={`inline-block text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded ${
                    state.passStatus === 'Esaurito' || state.passStatus === 'Scaduto'
                      ? 'bg-[#221139] text-[#C1FF72]'
                      : 'bg-[#FF751F] text-[#221139]'
                  }`}
                >
                  {state.passStatus === 'Esaurito'
                    ? 'Pass Sessione esaurito (0/5 crediti)'
                    : state.passStatus === 'Scaduto'
                    ? 'Pass Sessione scaduto dopo 30 gg'
                    : 'Pass Sessione · Carnet 29,90 €'}
                </span>

                <div className="font-display text-5xl text-[#221139] leading-none tabular-nums">29,90 €</div>
                <p className="text-sm text-[#5F4E70] leading-relaxed">
                  Carnet prepagato con <strong className="text-[#221139]">5 pasti Classic</strong> (
                  <strong className="text-[#221139]">5,98 € a pasto</strong> se utilizzati tutti; risparmio di{' '}
                  <strong className="text-[#221139]">4,60 €</strong> rispetto a 34,50 €). Valido{' '}
                  <strong className="text-[#221139]">30 giorni dall’attivazione</strong>, senza rinnovo automatico.
                </p>
                <div className="bg-[#F2E8FF] border border-[#D5B9FF] rounded-xl p-4 text-xs sm:text-sm text-[#221139] space-y-1">
                  <div>
                    Include <strong>prenotazione prioritaria 30 minuti</strong> (vs 15 minuti standard) e{' '}
                    <strong>accesso anticipato 48 ore</strong> al Trend del mese (non incluso nei 5 crediti, sempre a
                    8,90 €).
                  </div>
                  <div className="text-xs text-[#5F4E70]">
                    Acquisto simulato una tantum: nessun addebito o rinnovo automatico reale.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onActivatePass}
                  className="bg-[#FF751F] text-[#221139] font-extrabold text-sm px-6 py-3.5 rounded-xl shadow-[0_3px_0_#C04A07] cursor-pointer"
                >
                  {state.passPurchasesCount > 0
                    ? 'Acquista nuovo Pass Sessione (29,90 €)'
                    : 'Simula acquisto Pass Sessione (29,90 €)'}
                </button>
              </>
            )}
          </section>
        )}

        {/* TAB: NOTIFICHE DIMOSTRATIVE */}
        {activeTab === 'notifications' && (
          <section className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-black text-[#221139]">Notifiche dimostrative</h3>
                <p className="text-xs sm:text-sm text-[#5F4E70]">
                  Simulazione di email di benvenuto Prima Fila, alert di ritiro/Heating Station e avvisi scadenza Pass
                  Sessione.
                </p>
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="text-xs font-extrabold text-[#8C52FF] hover:underline cursor-pointer"
                >
                  Segna tutte come lette
                </button>
              )}
            </div>

            <div className="space-y-3">
              {state.notifications.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-xl p-4 border ${
                    n.read ? 'bg-white border-[#E4D8C1]' : 'bg-[#FFF3D6] border-[#8C52FF]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#8C52FF]">
                      {n.channel}
                    </span>
                    <span className="text-xs text-[#5F4E70] tabular-nums">
                      {new Date(n.time).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="font-extrabold text-sm text-[#221139]">{n.title}</div>
                  <p className="text-xs sm:text-sm text-[#5F4E70] mt-1">{n.body}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB: PROFILO */}
        {activeTab === 'profile' && (
          <section className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-6 space-y-4">
            <span className="inline-block bg-[#C1FF72] text-[#221139] text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded">
              Contatto fittizio
            </span>
            <h3 className="text-2xl font-black text-[#221139]">STUDENTE-001</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="bg-white border border-[#E4D8C1] rounded-xl p-3.5">
                <div className="text-xs text-[#5F4E70]">Campus</div>
                <div className="font-bold text-[#221139]">{state.campus}</div>
              </div>
              <div className="bg-white border border-[#E4D8C1] rounded-xl p-3.5">
                <div className="text-xs text-[#5F4E70]">Target età &amp; frequentazione</div>
                <div className="font-bold text-[#221139]">
                  {state.fasciaEta} · {state.tipoDiFrequentazione}
                </div>
              </div>
              <div className="bg-white border border-[#E4D8C1] rounded-xl p-3.5">
                <div className="text-xs text-[#5F4E70]">Campagna Prima Fila</div>
                <div className="font-bold text-[#221139]">{state.lead ? 'Iscritto (Demo)' : 'Non iscritto'}</div>
              </div>
              <div className="bg-white border border-[#E4D8C1] rounded-xl p-3.5">
                <div className="text-xs text-[#5F4E70]">Pasti ritirati</div>
                <div className="font-bold text-[#221139] tabular-nums">{state.purchases}</div>
              </div>
              <div className="bg-white border border-[#E4D8C1] rounded-xl p-3.5 sm:col-span-2">
                <div className="text-xs text-[#5F4E70]">Pass Sessione (29,90 €, 5 Classic, 30 gg)</div>
                <div className="font-bold text-[#221139] tabular-nums">
                  {state.passStatus}
                  {isPassActive
                    ? ` (${state.credits}/5 crediti · scade il ${formatItalianDate(state.passExpiresAt)})`
                    : state.passPurchasesCount > 0
                    ? ` (carnet acquistati: ${state.passPurchasesCount})`
                    : ''}
                </div>
              </div>
            </div>

            <div className="bg-[#F2E8FF] border border-[#D5B9FF] rounded-xl p-3.5 text-xs sm:text-sm text-[#221139]">
              Non vengono memorizzati dati personali reali (solo fascia d’età 18–34 e tipo di frequentazione su profilo
              simulato). Lo stato è salvato localmente nel browser e può essere azzerato in qualsiasi momento.
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigateView('crm')}
                className="border-2 border-[#221139] text-[#221139] font-extrabold text-sm px-5 py-3 rounded-xl hover:bg-[#221139] hover:text-[#FFF3D6] transition-colors cursor-pointer"
              >
                Visualizza eventi nel CRM demo
              </button>
              <button
                type="button"
                onClick={onResetDemo}
                className="inline-flex items-center gap-1.5 bg-[#221139] text-[#FFF3D6] font-bold text-sm px-5 py-3 rounded-xl cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Azzera demo</span>
              </button>
            </div>
          </section>
        )}
      </div>

      {/* SIDEBAR COLUMN */}
      <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
        <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-5 space-y-3">
          <h3 className="text-lg font-black text-[#221139]">Il tuo campus</h3>
          <label htmlFor="campusSelect" className="block text-xs font-semibold text-[#5F4E70]">
            Punto di ritiro (simulato)
          </label>
          <select
            id="campusSelect"
            value={state.campus}
            disabled={hasActiveOrder}
            onChange={(e) => onChooseCampus(e.target.value as CampusId)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#FFF3D6] border border-[#E4D8C1] text-sm font-bold text-[#221139] disabled:opacity-55"
          >
            <option value="Politecnico – Leonardo">Politecnico – Leonardo</option>
            <option value="Milano-Bicocca">Milano-Bicocca</option>
          </select>
          <p className="text-xs text-[#5F4E70]">
            {hasActiveOrder
              ? 'Cambio campus bloccato mentre una prenotazione è attiva.'
              : 'Distributore refrigerato + Heating Station con 5 microonde.'}
          </p>
          <button
            type="button"
            onClick={onRestock}
            className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-bold border border-[#E4D8C1] bg-white hover:border-[#8C52FF] text-[#221139] py-2 rounded-xl cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Ricarica stock simulato campus</span>
          </button>
        </div>

        <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-5 space-y-3">
          <h3 className="text-lg font-black text-[#221139]">La tua pausa</h3>
          <div className="text-sm text-[#5F4E70]">
            {state.order ? (
              <div>
                <div className="font-bold text-[#221139]">{state.order.name}</div>
                <div className="text-xs capitalize">
                  Stato: <strong>{state.order.status}</strong> ({state.order.pickupCode})
                </div>
              </div>
            ) : (
              'Nessun ordine attivo.'
            )}
          </div>
          <button
            type="button"
            onClick={() => onChangeTab('order')}
            className="w-full bg-[#C1FF72] text-[#221139] font-extrabold text-sm py-2.5 rounded-xl shadow-[0_3px_0_#83AD4C] cursor-pointer"
          >
            Apri ordine
          </button>
        </div>

        <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-5 space-y-3">
          <h3 className="text-lg font-black text-[#221139]">Prima Fila</h3>
          <p className="text-sm text-[#5F4E70]">
            {state.lead
              ? state.primaFilaRedeemed
                ? 'Iscrizione attiva; sconto 3,45 € già utilizzato nella demo.'
                : 'Iscrizione attiva! Prossimo Classic a 3,45 €.'
              : 'Non ancora iscritto nella demo.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigateView('site', 'prima')}
            className="w-full border-2 border-[#221139] text-[#221139] font-bold text-sm py-2.5 rounded-xl hover:bg-[#221139]/5 cursor-pointer"
          >
            Campagna di lancio
          </button>
        </div>
      </aside>
    </div>
  );
}
