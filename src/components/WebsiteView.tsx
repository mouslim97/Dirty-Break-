import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Flame,
  MailCheck,
  MapPin,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Utensils,
} from 'lucide-react';
import {
  CAMPUSES,
  CLASSIC_DISHES,
  DIETARY_LABELS,
  DietaryFilter,
  Dish,
  FAQ_ITEMS,
  FILTER_OPTIONS,
  TREND_DISH,
} from '../data/menuData.ts';
import { CampusId } from '../data/menuData.ts';
import { DemoState, filterDishes, getDishStock } from '../lib/dirtyBreakLogic.ts';
import { AppTab } from './AppView.tsx';

interface WebsiteViewProps {
  state: DemoState;
  onGoToApp: (tab?: AppTab, dish?: Dish) => void;
  onOpenDish: (dish: Dish) => void;
  onJoinPrimaFila: (campus: CampusId) => void;
  onScrollToSection: (id: string) => void;
}

export function WebsiteView({
  state,
  onGoToApp,
  onOpenDish,
  onJoinPrimaFila,
  onScrollToSection,
}: WebsiteViewProps) {
  const [siteFilter, setSiteFilter] = useState<DietaryFilter>('all');
  const [leadCampus, setLeadCampus] = useState<CampusId>(state.campus);
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);

  const visibleClassicDishes = filterDishes(CLASSIC_DISHES, siteFilter);

  const handlePrimaFilaSubmit = (e: FormEvent) => {
    e.preventDefault();
    onJoinPrimaFila(leadCampus);
  };

  return (
    <div>
      {/* HERO SECTION */}
      <section className="bg-gradient-to-br from-[#30124D] via-[#4C1C79] to-[#8C52FF] text-[#FFF3D6] rounded-b-[32px] overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 min-w-0 db-animate-enter">
            <div className="inline-block bg-[#C1FF72] text-[#221139] text-xs font-black uppercase tracking-wider px-3 py-1.5 rounded-md mb-4">
              In arrivo nei campus di Milano
            </div>
            <h1 className="font-display text-[3.1rem] sm:text-[4.5rem] lg:text-[5.5rem] leading-[0.96] tracking-tight mb-4">
              GOOD FOOD.
              <br />
              <span className="text-[#C1FF72]">FOR EVERYONE.</span>
            </h1>
            <p className="text-base sm:text-lg text-[#FFF3D6]/95 max-w-xl leading-relaxed mb-6">
              <strong className="text-[#C1FF72]">Your cravings deserve more.</strong> I piatti più virali dei social,
              direttamente in università. Pasti completi, pronti in pochi minuti, sotto i 10 €, con un menu pensato per
              diverse esigenze alimentari.
            </p>

            <div className="flex flex-wrap gap-3 mb-4">
              <button
                type="button"
                onClick={() => onScrollToSection('prima')}
                className="inline-flex items-center justify-center gap-2 bg-[#FF751F] text-[#221139] font-extrabold text-sm sm:text-base px-6 py-3.5 rounded-xl shadow-[0_4px_0_#C04A07] hover:-translate-y-0.5 transition-transform cursor-pointer"
              >
                <span>Entra in Prima Fila</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onGoToApp('menu')}
                className="inline-flex items-center justify-center gap-2 bg-[#C1FF72] text-[#221139] font-extrabold text-sm sm:text-base px-6 py-3.5 rounded-xl shadow-[0_4px_0_#83AD4C] hover:-translate-y-0.5 transition-transform cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Prova l’app</span>
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#FFF3D6]/85">
              Primo pasto Classic a metà prezzo (<strong className="text-[#C1FF72] tabular-nums">3,45 €</strong>) nella
              settimana di apertura, secondo il piano di lancio.
            </p>
          </div>

          <div className="lg:col-span-5 relative min-w-0 db-animate-enter-delay">
            <div className="rounded-3xl overflow-hidden border-3 border-[#221139] shadow-[10px_10px_0_#170B28] bg-[#221139]">
              <img
                src="/assets/dishes/img_0.jpg"
                alt="Composizione illustrativa dei cinque piatti Classic Dirty Break"
                className="w-full aspect-[16/10] sm:aspect-[4/3] object-cover"
              />
            </div>
            <div className="absolute -top-3 -right-1 sm:-right-3 bg-[#C1FF72] text-[#221139] border-3 border-[#221139] rounded-2xl px-3.5 py-2 font-display text-xl sm:text-2xl leading-none tracking-wide rotate-6 shadow-md">
              HOT &amp; READY!
            </div>
          </div>
        </div>
      </section>

      {/* PROOF STRIP */}
      <div className="bg-[#221139] text-[#FFF3D6] py-3.5 px-5 border-y border-white/10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs sm:text-sm font-extrabold tracking-wider uppercase">
          <span>5 CLASSIC PROPOSTI</span>
          <span className="text-[#C1FF72]">✦</span>
          <span>1 TREND AL MESE</span>
          <span className="text-[#FF751F]">✦</span>
          <span>PIÙ SCELTA ALIMENTARE</span>
          <span className="text-[#C1FF72]">✦</span>
          <span>SOTTO 10 €</span>
        </div>
      </div>

      {/* MENU INTERATTIVO */}
      <section id="menu" className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-14 sm:py-16 scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
          <div>
            <span className="inline-block bg-[#FF751F] text-[#221139] text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded mb-2">
              Classic · 6,90 €
            </span>
            <h2 className="font-display text-4xl sm:text-5xl text-[#221139] leading-none">FAME? SCEGLI.</h2>
          </div>
          <p className="text-sm sm:text-base text-[#5F4E70] max-w-md">
            Cinque Classic proposti. Ogni mese un nuovo piatto Trend a 8,90 €, ispirato ai food trend social. Immagini
            illustrative e prezzi obiettivo.
          </p>
        </div>

        {/* Dietary Filters */}
        <div className="mb-6 space-y-2">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtra il menu del sito">
            {FILTER_OPTIONS.map((opt) => {
              const active = siteFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSiteFilter(opt.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${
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
          <p className="text-xs text-[#5F4E70]">
            Filtri riferiti a <strong>caratteristiche previste</strong> (0 piatti ancora certificati/verificati con il produttore).
          </p>
        </div>

        {/* Classic Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleClassicDishes.map((dish) => {
            const stock = getDishStock(state, dish.id);
            return (
              <article
                key={dish.id}
                className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl overflow-hidden flex flex-col hover:border-[#8C52FF] transition-colors"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={dish.img}
                    alt={`Illustrazione del piatto ${dish.name}`}
                    className="w-full aspect-[16/10] object-cover"
                  />
                  <span className="absolute top-3 right-3 bg-[#221139]/90 text-[#FFF3D6] text-[11px] font-bold px-2.5 py-1 rounded-md tabular-nums">
                    {stock > 0 ? `${stock} disp. (${state.campus.split(' ')[0]})` : 'Esaurito (demo)'}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="text-lg font-extrabold text-[#221139] mb-2">{dish.name}</h3>

                  <div className="flex flex-wrap gap-1.5 mb-2.5">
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

                  <p className="text-sm text-[#5F4E70] mb-4 flex-1">{dish.desc}</p>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E4D8C1]">
                    <div className="font-black text-xl text-[#221139] tabular-nums">6,90 €</div>
                    <button
                      type="button"
                      onClick={() => onOpenDish(dish)}
                      className="inline-flex items-center gap-1.5 border-2 border-[#221139] text-[#221139] font-bold text-sm px-3.5 py-2 rounded-xl hover:bg-[#221139] hover:text-[#FFF3D6] transition-colors cursor-pointer"
                    >
                      <span>Scopri nell’app</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <p className="text-xs text-[#5F4E70] mt-4">
          Le etichette alimentari indicano requisiti di progetto, non certificazioni già ottenute. Menu inclusivo
          proposto, da approvare con il gruppo e verificare con il produttore.
        </p>

        {/* Monthly Trend Spotlight */}
        <div className="mt-6 bg-[#30124D] text-[#FFF3D6] rounded-2xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center border-2 border-[#221139]">
          <div className="md:col-span-4 rounded-xl overflow-hidden border border-white/15">
            <img
              src={TREND_DISH.img}
              alt="Anteprima Trend del mese Dirty Break"
              className="w-full aspect-[16/10] object-cover"
            />
          </div>
          <div className="md:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-[#C1FF72] text-[#221139] text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded">
                Trend del mese · 8,90 €
              </span>
              <span className="text-xs font-semibold text-[#FFF3D6]/80">
                Ispirato a TikTok &amp; Instagram · Ricetta da definire
              </span>
            </div>
            <h3 className="font-display text-3xl sm:text-4xl leading-none">{TREND_DISH.name}</h3>
            <p className="text-sm sm:text-base text-[#FFF3D6]/90">{TREND_DISH.desc}</p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenDish(TREND_DISH)}
                className="inline-flex items-center gap-2 bg-[#FF751F] text-[#221139] font-extrabold text-sm px-5 py-2.5 rounded-xl shadow-[0_3px_0_#C04A07] cursor-pointer"
              >
                <Flame className="w-4 h-4" />
                <span>Vedi scheda Trend nell’app</span>
              </button>
              <span className="text-xs text-[#C1FF72] font-semibold">
                Accesso anticipato 48h con Break Pass (a prezzo pieno)
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* INCLUSIVITÀ ALIMENTARE */}
      <section id="inclusivity" className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-6 scroll-mt-24">
        <div className="bg-[#35134F] text-[#FFF3D6] rounded-[28px] p-6 sm:p-10 space-y-6">
          <div>
            <span className="inline-block bg-[#C1FF72] text-[#221139] text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded mb-3">
              Più scelta, stessa pausa
            </span>
            <h2 className="font-display text-4xl sm:text-5xl leading-none mb-3">
              DIFFERENT TASTES.
              <br />
              SAME BREAK.
            </h2>
            <p className="text-sm sm:text-base text-[#FFF3D6]/90 max-w-2xl">
              La pausa è un momento da condividere. Progettiamo un menu inclusivo che tenga conto di esigenze alimentari
              diverse nello stesso distributore.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[#221139]">
            <article className="bg-[#C1FF72] rounded-2xl p-5 space-y-2">
              <h3 className="text-xl font-black">Halal</h3>
              <p className="text-sm leading-relaxed">
                Carne da fornitori certificati e verifica di tutti gli ingredienti e della preparazione in filiera.
              </p>
            </article>
            <article className="bg-[#FF751F] rounded-2xl p-5 space-y-2">
              <h3 className="text-xl font-black">Senza glutine</h3>
              <p className="text-sm leading-relaxed">
                Una proposta dedicata (Dubai Chocolate Pancakes), con controllo delle contaminazioni e idoneità ancora da verificare.
              </p>
            </article>
            <article className="bg-[#E2D0FF] rounded-2xl p-5 space-y-2">
              <h3 className="text-xl font-black">Vegetariano</h3>
              <p className="text-sm leading-relaxed">
                Due proposte senza carne previste (Cheesy Mac e Dubai Chocolate Pancakes), con ingredienti da verificare.
              </p>
            </article>
          </div>

          <p className="text-xs text-[#FFF3D6]/80">
            Requisiti del concept: nessuna certificazione o idoneità alimentare ufficiale è dichiarata nella demo.
          </p>
        </div>
      </section>

      {/* COME FUNZIONA DIRTY BREAK */}
      <section id="come-funziona" className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-14 scroll-mt-24">
        <div className="mb-8">
          <span className="inline-block bg-[#8C52FF] text-[#FFF3D6] text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded mb-2">
            Come funziona
          </span>
          <h2 className="font-display text-4xl sm:text-5xl text-[#221139] leading-none">DAL TAP AL PASTO.</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: '1',
              icon: Smartphone,
              title: 'Scegli il campus e il piatto',
              desc: 'Consulta menu e disponibilità simulata nell’app. Puoi riservare il pasto per 15 minuti tra una lezione e l’altra.',
            },
            {
              step: '2',
              icon: Clock,
              title: 'Acquista e riscalda',
              desc: 'Il servizio prevede pagamento digitale (o credito Break Pass) e riscaldamento rapido integrato nel distributore.',
            },
            {
              step: '3',
              icon: Utensils,
              title: 'Ritira e goditi il break',
              desc: 'Mostra il codice di ritiro al Dirty Break Corner: il pasto viene erogato caldo con posate e tovagliolo.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-grid place-items-center w-11 h-11 rounded-full bg-[#8C52FF] text-[#FFF3D6] font-display text-2xl">
                    {item.step}
                  </span>
                  <Icon className="w-5 h-5 text-[#FF751F]" />
                </div>
                <h3 className="text-lg font-extrabold text-[#221139]">{item.title}</h3>
                <p className="text-sm text-[#5F4E70] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* DIRTY BREAK CORNER & CAMPUS */}
      <section id="corner" className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-10 scroll-mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="rounded-3xl overflow-hidden border-2 border-[#221139] shadow-[8px_8px_0_#8C52FF] bg-[#221139]">
              <img
                src="/assets/aistudio/Dirty_Break_corner_c2e361ac.png"
                alt="Render concettuale del Dirty Break Corner in campus"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <span className="inline-block bg-[#8C52FF] text-[#FFF3D6] text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded">
              Il nostro spazio &amp; i campus pilota
            </span>
            <h2 className="font-display text-4xl sm:text-5xl text-[#221139] leading-none">
              NON SOLO UN DISTRIBUTORE.
            </h2>
            <p className="text-sm sm:text-base text-[#5F4E70] leading-relaxed">
              Dirty Break Corner: un punto riconoscibile in campus con distributore intelligente refrigerato, modulo di
              riscaldamento integrato, schermo touch, grafica neon urban e una piccola area sgabelli per la pausa.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {CAMPUSES.map((c) => (
                <div key={c.id} className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-xl p-4 space-y-1">
                  <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#221139]">
                    <MapPin className="w-4 h-4 text-[#FF751F] shrink-0" />
                    <span>{c.university}</span>
                  </div>
                  <div className="text-xs font-bold text-[#8C52FF]">{c.campusLabel}</div>
                  <div className="text-xs text-[#5F4E70]">{c.spotLabel}</div>
                  <div className="text-[11px] text-[#5F4E70]">{c.hoursLabel}</div>
                </div>
              ))}
            </div>

            <p className="text-xs text-[#5F4E70]">
              Render concettuale; installazioni fisiche e accordi con Politecnico di Milano e Milano-Bicocca non ancora
              confermati.
            </p>

            <button
              type="button"
              onClick={() => onGoToApp('menu')}
              className="inline-flex items-center gap-2 border-2 border-[#221139] text-[#221139] font-extrabold text-sm px-5 py-3 rounded-xl hover:bg-[#221139] hover:text-[#FFF3D6] transition-colors cursor-pointer"
            >
              <span>Scegli il campus nella demo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* BREAK PASS */}
      <section id="pass" className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-12 scroll-mt-24">
        <div className="bg-[#C1FF72] text-[#221139] rounded-[28px] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border-2 border-[#221139]">
          <div className="lg:col-span-8 space-y-4">
            <span className="inline-block bg-[#FF751F] text-[#221139] text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded">
              Break Pass · Abbonamento mensile
            </span>
            <h2 className="font-display text-4xl sm:text-5xl leading-none">10 BREAK. UNA SCELTA SMART.</h2>
            <p className="text-sm sm:text-base font-medium">
              Pensato per le giornate più lunghe tra laboratori, biblioteche e lezioni in campus.
            </p>
            <ul className="space-y-2 text-sm sm:text-base font-semibold">
              <li className="flex items-start gap-2">
                <Check className="w-5 h-5 text-[#221139] shrink-0 mt-0.5" />
                <span>10 pasti Classic inclusi al mese (gestione crediti in app)</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-5 h-5 text-[#221139] shrink-0 mt-0.5" />
                <span>Prezzo equivalente di 5,99 € a pasto (risparmio di 9,10 € vs 69,00 €)</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-5 h-5 text-[#221139] shrink-0 mt-0.5" />
                <span>Accesso anticipato di 48 ore ai piatti Trend mensili, a prezzo pieno (8,90 €)</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-5 h-5 text-[#221139] shrink-0 mt-0.5" />
                <span>Promemoria prima di scadenza e rinnovo; disdetta simulabile in app in qualsiasi momento</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4 bg-[#FFFAF0] border-2 border-[#221139] rounded-2xl p-6 text-center space-y-3 shadow-[6px_6px_0_#221139]">
            <div className="text-xs font-bold uppercase tracking-wider text-[#5F4E70]">Piano Mensile (Demo)</div>
            <div className="font-display text-5xl sm:text-6xl leading-none text-[#221139] tabular-nums">59,90 €</div>
            <div className="text-sm font-semibold text-[#5F4E70]">al mese · 5,99 € / pasto equiv.</div>
            <button
              type="button"
              onClick={() => onGoToApp('pass')}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#221139] text-[#FFF3D6] font-extrabold text-sm px-5 py-3.5 rounded-xl shadow-[0_3px_0_#593390] hover:-translate-y-0.5 transition-transform cursor-pointer"
            >
              <span>Scopri Break Pass nell’app</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* CAMPAGNA PRIMA FILA */}
      <section id="prima" className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-12 scroll-mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-4">
            <span className="inline-block bg-[#C1FF72] text-[#221139] text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded">
              Campagna di lancio
            </span>
            <h2 className="font-display text-4xl sm:text-5xl text-[#221139] leading-none">IN PRIMA FILA.</h2>
            <p className="text-sm sm:text-base text-[#221139] leading-relaxed">
              Iscriviti alla lista pre-lancio e ottieni il tuo <strong>primo pasto Classic a metà prezzo: 3,45 €</strong>{' '}
              nella settimana di apertura (1–7 marzo 2027, data proposta). Il vantaggio si attiva subito anche nella
              demo interattiva.
            </p>
            <div className="flex items-start gap-2.5 bg-[#FFFAF0] border border-[#E4D8C1] rounded-xl p-4 text-xs sm:text-sm text-[#5F4E70]">
              <ShieldCheck className="w-5 h-5 text-[#8C52FF] shrink-0 mt-0.5" />
              <p>
                Questa è una dimostrazione universitaria: non è una lista d’attesa reale e non raccoglie email o dati
                personali. Utilizza il profilo fittizio <strong>STUDENTE-001</strong>.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#221139] text-[#FFF3D6] rounded-[26px] p-6 sm:p-8 space-y-4">
            <h3 className="font-display text-3xl leading-none">PROVA L’ISCRIZIONE</h3>
            <p className="text-sm text-[#FFF3D6]/85">
              Profilo test: <strong>STUDENTE-001</strong>. Seleziona il tuo campus per ricevere il coupon simulato da{' '}
              <strong className="text-[#C1FF72]">3,45 €</strong>.
            </p>

            <form onSubmit={handlePrimaFilaSubmit} className="space-y-4">
              <div>
                <label htmlFor="leadCampus" className="block text-xs font-bold uppercase tracking-wider text-[#FFF3D6]/80 mb-1.5">
                  Campus di riferimento (simulato)
                </label>
                <select
                  id="leadCampus"
                  value={leadCampus}
                  disabled={state.order?.status === 'riservato'}
                  onChange={(e) => setLeadCampus(e.target.value as CampusId)}
                  className="w-full px-3.5 py-3 rounded-xl bg-[#FFFAF0] text-[#221139] font-semibold text-sm border border-[#E4D8C1] disabled:opacity-60"
                >
                  <option value="Politecnico – Leonardo">Politecnico – Leonardo</option>
                  <option value="Milano-Bicocca">Milano-Bicocca</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#FF751F] text-[#221139] font-extrabold text-sm sm:text-base px-5 py-3.5 rounded-xl shadow-[0_3px_0_#C04A07] hover:-translate-y-0.5 transition-transform cursor-pointer"
              >
                <span>{state.lead ? 'Iscrizione già attiva (Demo)' : 'Simula iscrizione a Prima Fila →'}</span>
              </button>
            </form>

            {state.lead && (
              <div
                aria-live="polite"
                className="bg-[#35134F] border border-[#C1FF72]/60 rounded-2xl p-4 space-y-2.5 text-sm"
              >
                <div className="flex items-center gap-2 text-[#C1FF72] font-extrabold">
                  <MailCheck className="w-4 h-4 shrink-0" />
                  <span>Comunicazione di benvenuto simulata</span>
                </div>
                <p className="text-xs sm:text-sm text-[#FFF3D6]/90 leading-relaxed">
                  <strong>Oggetto:</strong> Sei in Prima Fila su {state.leadCampus ?? state.campus}! Il tuo primo
                  Classic ti aspetta a <strong>3,45 €</strong> invece di 6,90 €.
                </p>
                <button
                  type="button"
                  onClick={() => onGoToApp('menu')}
                  className="inline-flex items-center gap-1.5 bg-[#C1FF72] text-[#221139] font-extrabold text-xs sm:text-sm px-4 py-2 rounded-xl cursor-pointer"
                >
                  <span>Usa ora il vantaggio nell’app</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-4xl mx-auto px-5 sm:px-8 lg:px-12 py-12 scroll-mt-24">
        <div className="text-center mb-8 space-y-2">
          <span className="inline-block bg-[#8C52FF] text-[#FFF3D6] text-xs font-black uppercase tracking-wider px-2.5 py-1 rounded">
            Domande frequenti
          </span>
          <h2 className="font-display text-4xl sm:text-5xl text-[#221139] leading-none">TUTTO QUELLO CHE SERVE SAPERE.</h2>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openFaqId === item.id;
            return (
              <div key={item.id} className="bg-[#FFFAF0] border border-[#E4D8C1] rounded-2xl overflow-hidden">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-[#221139] hover:bg-[#FFF3D6]/60 transition-colors cursor-pointer"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#8C52FF] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-[#5F4E70] leading-relaxed border-t border-[#E4D8C1]/60 pt-3">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* FINAL APP ACCESS CTA */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pb-8">
        <div className="bg-[#8C52FF] text-[#FFF3D6] rounded-[28px] p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-2 border-[#221139]">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display text-4xl sm:text-5xl leading-none">PRONTO PER IL TUO BREAK?</h2>
            <p className="text-sm sm:text-base text-[#FFF3D6]/95">
              Prova il flusso completo nell’applicazione interattiva: seleziona il campus, riserva per 15 minuti,
              conferma il ritiro simulato e osserva gli eventi nel CRM.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onGoToApp('menu')}
              className="inline-flex items-center gap-2 bg-[#FF751F] text-[#221139] font-extrabold text-sm px-6 py-3.5 rounded-xl shadow-[0_3px_0_#C04A07] cursor-pointer"
            >
              <span>Accedi all’app interattiva</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
