import { useEffect } from 'react';
import { X, Clock, Flame, MapPin, ShieldAlert, Lock, RotateCcw } from 'lucide-react';
import { DIETARY_LABELS, Dish } from '../data/menuData.ts';
import {
  DemoState,
  getDishPricing,
  getDishStock,
  getReservationMinutes,
} from '../lib/dirtyBreakLogic.ts';

interface DishModalProps {
  dish: Dish | null;
  state: DemoState;
  onClose: () => void;
  onReserve: (dishId: string) => void;
  onActivatePass: () => void;
  onRestock: () => void;
  onGoToOrder: () => void;
}

export function DishModal({
  dish,
  state,
  onClose,
  onReserve,
  onActivatePass,
  onRestock,
  onGoToOrder,
}: DishModalProps) {
  useEffect(() => {
    if (!dish) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [dish, onClose]);

  if (!dish) return null;

  const pricing = getDishPricing(state, dish);
  const stock = getDishStock(state, dish.id);
  const hasActiveOrder = state.order?.status === 'riservato';
  const reservationMinutes = getReservationMinutes(state);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#160C28]/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#FFF3D6] border-2 border-[#221139] rounded-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-[0_24px_70px_rgba(17,7,35,0.45)] p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            {dish.isTrend && (
              <span className="inline-block bg-[#C1FF72] text-[#221139] text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded mb-1">
                Trend del mese · Social Drop
              </span>
            )}
            <h3 id="dish-modal-title" className="font-display text-3xl sm:text-4xl text-[#221139] leading-none">
              {dish.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi scheda piatto"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E4D8C1] bg-[#FFFAF0] text-[#221139] hover:bg-[#221139] hover:text-[#FFF3D6] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="rounded-xl overflow-hidden border border-[#E4D8C1] mb-3 bg-[#FFF3D6]">
          <img
            src={dish.img}
            alt={`Illustrazione del piatto ${dish.name}`}
            className="w-full aspect-[16/10] object-cover object-center"
          />
        </div>

        {/* Dietary labels & Simulated Stock */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <div className="flex flex-wrap gap-1.5">
            {dish.tags.map((t) => (
              <span
                key={t}
                className={`text-xs font-extrabold px-2.5 py-0.5 rounded-md ${
                  t === 'halal'
                    ? 'bg-[#C1FF72] text-[#221139]'
                    : t === 'gf'
                    ? 'bg-[#FFDFae] text-[#221139]'
                    : 'bg-[#E8D9FF] text-[#221139]'
                }`}
              >
                {DIETARY_LABELS[t]}
              </span>
            ))}
          </div>
          <span
            className={`text-xs font-bold px-2.5 py-0.5 rounded-md tabular-nums ${
              stock > 2
                ? 'bg-[#FFFAF0] border border-[#E4D8C1] text-[#221139]'
                : stock > 0
                ? 'bg-[#FF751F]/20 border border-[#FF751F] text-[#221139]'
                : 'bg-red-100 border border-red-300 text-red-900'
            }`}
          >
            {stock > 0 ? `Disponibilità simulata: ${stock}` : 'Esaurito nella demo'}
          </span>
        </div>
        <div className="text-[11px] font-semibold text-[#5F4E70] mb-2.5">
          Stato verifica: caratteristiche previste, non ancora verificate con il produttore.
        </div>

        <p className="text-sm text-[#221139] mb-3 leading-snug">{dish.desc}</p>

        {/* Price & Specs Grid */}
        <div className="grid grid-cols-3 gap-2 mb-3 bg-[#FFFAF0] border border-[#E4D8C1] rounded-xl p-2.5 text-center">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#5F4E70]">Prezzo demo</div>
            <div className="text-sm font-black text-[#221139] tabular-nums">{pricing.displayPrice}</div>
          </div>
          <div className="border-x border-[#E4D8C1]">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#5F4E70] flex items-center justify-center gap-1">
              <Flame className="w-3 h-3 text-[#FF751F]" /> Kcal ind.
            </div>
            <div className="text-sm font-bold text-[#221139] tabular-nums">{dish.kcalIndicative} kcal</div>
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#5F4E70] flex items-center justify-center gap-1">
              <Clock className="w-3 h-3 text-[#8C52FF]" /> Microonde
            </div>
            <div className="text-sm font-bold text-[#221139] tabular-nums">~{dish.prepSeconds}s</div>
          </div>
        </div>

        <div className="space-y-2 text-xs sm:text-sm mb-3">
          <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-xl p-3">
            <div className="font-bold text-[#221139] mb-0.5">Ingredienti proposti</div>
            <p className="text-[#5F4E70] leading-snug">{dish.ingredients}</p>
          </div>
          <div className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-xl p-3">
            <div className="font-bold text-[#221139] mb-0.5">Allergeni indicativi</div>
            <p className="text-[#5F4E70] leading-snug">{dish.allergens}</p>
          </div>
        </div>

        <div className="flex items-start gap-2 bg-[#F2E8FF] border border-[#D5B9FF] rounded-xl p-2.5 text-xs text-[#221139] mb-3">
          <ShieldAlert className="w-4 h-4 text-[#8C52FF] shrink-0 mt-0.5" />
          <p className="leading-snug">
            Requisiti alimentari, contaminazioni crociate, certificazioni e valori nutrizionali da verificare con il
            produttore. Nessun pagamento o erogazione reale.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-[#5F4E70] mb-3.5">
          <MapPin className="w-3.5 h-3.5 text-[#FF751F]" />
          <span>
            Campus selezionato: {state.campus} · Riserva valida {reservationMinutes} minuti
            {reservationMinutes === 30 ? ' (prioritaria Pass Sessione)' : ''}
          </span>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2.5">
          {hasActiveOrder ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToOrder();
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#C1FF72] text-[#221139] font-extrabold text-sm px-4 py-3 rounded-xl shadow-[0_3px_0_#83AD4C] cursor-pointer"
            >
              Hai già una prenotazione attiva → Vai all’ordine
            </button>
          ) : pricing.trendLocked ? (
            <button
              type="button"
              onClick={() => {
                onActivatePass();
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#8C52FF] text-[#FFF3D6] font-extrabold text-sm px-4 py-3 rounded-xl shadow-[0_3px_0_#30124D] cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>Attiva Pass Sessione (29,90 €) per accesso anticipato 48h</span>
            </button>
          ) : stock <= 0 ? (
            <button
              type="button"
              onClick={onRestock}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#C1FF72] text-[#221139] font-extrabold text-sm px-4 py-3 rounded-xl shadow-[0_3px_0_#83AD4C] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Ricarica distributore (demo)</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onReserve(dish.id)}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#FF751F] text-[#221139] font-extrabold text-sm px-4 py-3 rounded-xl shadow-[0_3px_0_#C04A07] hover:-translate-y-0.5 transition-transform cursor-pointer"
            >
              Riserva il pasto per {reservationMinutes} min
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center border-2 border-[#221139] text-[#221139] font-bold text-sm px-4 py-3 rounded-xl hover:bg-[#221139]/5 cursor-pointer"
          >
            Torna al menu
          </button>
        </div>
      </div>
    </div>
  );
}
