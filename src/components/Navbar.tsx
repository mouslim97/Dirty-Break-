import { Menu, X, Bell, Sparkles } from 'lucide-react';
import { useState } from 'react';

export type MainView = 'site' | 'app' | 'crm';

interface NavbarProps {
  currentView: MainView;
  unreadNotifications: number;
  hasActiveOrder: boolean;
  onNavigate: (view: MainView, anchor?: string) => void;
  onOpenNotifications: () => void;
}

export function Navbar({
  currentView,
  unreadNotifications,
  hasActiveOrder,
  onNavigate,
  onOpenNotifications,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (view: MainView, anchor?: string) => {
    setMobileOpen(false);
    onNavigate(view, anchor);
  };

  return (
    <>
      <div className="bg-[#221139] text-[#FFF3D6] text-[11px] sm:text-xs font-medium tracking-wide text-center py-2 px-4 border-b border-white/10">
        PROTOTIPO UNIVERSITARIO • Bootcamp POLIMI • Menu inclusivo proposto • Nessun pagamento o ordine reale
      </div>

      <header className="sticky top-0 z-30 bg-[#FFF3D6]/95 backdrop-blur-md border-b border-[#E4D8C1]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 h-18 flex items-center justify-between gap-4">
          {/* Left: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleLink('site')}
            aria-label="Dirty Break, pagina iniziale"
            className="db-wordmark inline-flex items-center gap-1.5 font-display text-2xl sm:text-[28px] tracking-tight text-[#221139] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C52FF] rounded"
          >
            <span className="font-black italic">DIRTY</span>
            <span className="bg-[#FF751F] text-[#221139] px-2 py-0.5 rounded shadow-[3px_3px_0_#C1FF72] font-black italic">
              BREAK
            </span>
          </button>

          {/* Center: Single-row Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2" aria-label="Navigazione principale">
            <button
              type="button"
              onClick={() => handleLink('site')}
              className={`px-3 py-2 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 border-b-2 ${
                currentView === 'site'
                  ? 'border-[#8C52FF] text-[#221139]'
                  : 'border-transparent text-[#5F4E70] hover:text-[#221139]'
              }`}
            >
              Sito
            </button>
            <button
              type="button"
              onClick={() => handleLink('site', 'menu')}
              className="px-3 py-2 text-sm font-bold text-[#5F4E70] hover:text-[#221139] transition-colors cursor-pointer whitespace-nowrap shrink-0 border-b-2 border-transparent"
            >
              Menu
            </button>
            <button
              type="button"
              onClick={() => handleLink('site', 'pass')}
              className="px-3 py-2 text-sm font-bold text-[#5F4E70] hover:text-[#221139] transition-colors cursor-pointer whitespace-nowrap shrink-0 border-b-2 border-transparent"
            >
              Pass Sessione
            </button>
            <button
              type="button"
              onClick={() => handleLink('site', 'prima')}
              className="px-3 py-2 text-sm font-bold text-[#5F4E70] hover:text-[#221139] transition-colors cursor-pointer whitespace-nowrap shrink-0 border-b-2 border-transparent"
            >
              Prima Fila
            </button>
            <button
              type="button"
              onClick={() => handleLink('site', 'faq')}
              className="px-3 py-2 text-sm font-bold text-[#5F4E70] hover:text-[#221139] transition-colors cursor-pointer whitespace-nowrap shrink-0 border-b-2 border-transparent"
            >
              FAQ
            </button>
            <button
              type="button"
              onClick={() => handleLink('crm')}
              className={`px-3 py-2 text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 border-b-2 ${
                currentView === 'crm'
                  ? 'border-[#8C52FF] text-[#221139]'
                  : 'border-transparent text-[#5F4E70] hover:text-[#221139]'
              }`}
            >
              Demo CRM
            </button>
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenNotifications();
              }}
              aria-label={`Notifiche dimostrative (${unreadNotifications} non lette)`}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#E4D8C1] bg-[#FFFAF0] text-[#221139] hover:border-[#8C52FF] transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#FF751F] text-[#221139] text-[11px] font-black flex items-center justify-center border border-[#221139] tabular-nums">
                  {unreadNotifications}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleLink('app')}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-extrabold text-sm transition-transform active:translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0 ${
                currentView === 'app'
                  ? 'bg-[#221139] text-[#FFF3D6] shadow-[0_3px_0_#593390]'
                  : 'bg-[#FF751F] text-[#221139] shadow-[0_3px_0_#C04A07] hover:-translate-y-0.5'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>{hasActiveOrder ? 'Ordine attivo' : 'Prova l’app'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Chiudi menu' : 'Apri menu'}
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#E4D8C1] bg-[#FFFAF0] text-[#221139] cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[#E4D8C1] bg-[#FFFAF0] px-5 py-4 space-y-1">
            <button
              type="button"
              onClick={() => handleLink('site')}
              className={`w-full text-left px-3 py-2.5 rounded-lg font-bold text-sm ${
                currentView === 'site' ? 'bg-[#8C52FF]/15 text-[#221139]' : 'text-[#221139]'
              }`}
            >
              Sito
            </button>
            <button
              type="button"
              onClick={() => handleLink('site', 'menu')}
              className="w-full text-left px-3 py-2.5 rounded-lg font-bold text-sm text-[#221139]"
            >
              Menu interattivo
            </button>
            <button
              type="button"
              onClick={() => handleLink('site', 'pass')}
              className="w-full text-left px-3 py-2.5 rounded-lg font-bold text-sm text-[#221139]"
            >
              Pass Sessione
            </button>
            <button
              type="button"
              onClick={() => handleLink('site', 'prima')}
              className="w-full text-left px-3 py-2.5 rounded-lg font-bold text-sm text-[#221139]"
            >
              Campagna Prima Fila
            </button>
            <button
              type="button"
              onClick={() => handleLink('site', 'faq')}
              className="w-full text-left px-3 py-2.5 rounded-lg font-bold text-sm text-[#221139]"
            >
              FAQ
            </button>
            <button
              type="button"
              onClick={() => handleLink('crm')}
              className={`w-full text-left px-3 py-2.5 rounded-lg font-bold text-sm ${
                currentView === 'crm' ? 'bg-[#8C52FF]/15 text-[#221139]' : 'text-[#221139]'
              }`}
            >
              Dashboard CRM & Automazioni
            </button>
          </div>
        )}
      </header>
    </>
  );
}
