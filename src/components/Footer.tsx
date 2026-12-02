import { Download, RotateCcw } from 'lucide-react';
import { MainView } from './Navbar.tsx';

interface FooterProps {
  onNavigate: (view: MainView, anchor?: string) => void;
  onResetDemo: () => void;
  showInstallButton?: boolean;
  hasFloatingBanner?: boolean;
  onRequestInstall?: () => void;
}

export function Footer({
  onNavigate,
  onResetDemo,
  showInstallButton = false,
  hasFloatingBanner = false,
  onRequestInstall,
}: FooterProps) {
  return (
    <footer
      className={`bg-[#221139] text-[#FFF3D6] border-t border-white/10 mt-12 ${
        hasFloatingBanner ? 'pb-44 sm:pb-10' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="font-display text-3xl tracking-wider text-[#FFF3D6]">
            DIRTY <span className="text-[#FF751F]">BREAK</span>
          </div>
          <p className="text-sm font-semibold text-[#C1FF72]">Your cravings deserve more.</p>
          <p className="text-xs text-[#FFF3D6]/75 max-w-md">
            Progetto didattico universitario • Bootcamp POLIMI (dicembre 2026). Prezzi obiettivo dal piano di gruppo;
            menu inclusivo proposto da validare con il produttore. Visual e installazioni: concept.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('app')}
            className="px-4 py-2.5 rounded-xl bg-[#FF751F] text-[#221139] font-extrabold text-sm shadow-[0_3px_0_#C04A07] cursor-pointer"
          >
            Apri app interattiva
          </button>
          <button
            type="button"
            onClick={() => onNavigate('crm')}
            className="px-4 py-2.5 rounded-xl bg-[#C1FF72] text-[#221139] font-extrabold text-sm shadow-[0_3px_0_#83AD4C] cursor-pointer"
          >
            Apri demo CRM
          </button>
          {showInstallButton && onRequestInstall && (
            <button
              type="button"
              onClick={onRequestInstall}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#8C52FF] text-[#FFF3D6] font-extrabold text-sm hover:brightness-110 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Installa app</span>
            </button>
          )}
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#FFF3D6]/30 text-[#FFF3D6] font-bold text-sm hover:bg-white/10 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Azzera demo</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
