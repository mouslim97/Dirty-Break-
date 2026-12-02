import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Monitor,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { InstallPlatform, PlatformDetectionDetails } from '../lib/pwaUtils.ts';
import { InstallResult } from '../hooks/usePWAInstall.ts';

interface PWAInstallBannerProps {
  isInstalled: boolean;
  isDirectInstallAvailable: boolean;
  isBannerVisible: boolean;
  showGuideModal: boolean;
  platformDetails: PlatformDetectionDetails;
  onTriggerInstall: () => Promise<InstallResult>;
  onDismissBanner: () => void;
  onOpenGuideModal: () => void;
  onCloseGuideModal: () => void;
}

const PLATFORM_TABS: { id: InstallPlatform; label: string }[] = [
  { id: 'ios', label: 'iPhone / iPad' },
  { id: 'android', label: 'Android' },
  { id: 'desktop', label: 'Computer' },
];

export function PWAInstallBanner({
  isInstalled,
  isDirectInstallAvailable,
  isBannerVisible,
  showGuideModal,
  platformDetails,
  onTriggerInstall,
  onDismissBanner,
  onOpenGuideModal,
  onCloseGuideModal,
}: PWAInstallBannerProps) {
  const [selectedTab, setSelectedTab] = useState<InstallPlatform>(platformDetails.tab);
  const [isPrompting, setIsPrompting] = useState(false);

  useEffect(() => {
    setSelectedTab(platformDetails.tab);
  }, [platformDetails.tab]);

  useEffect(() => {
    if (!showGuideModal) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseGuideModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showGuideModal, onCloseGuideModal]);

  const handleInstallClick = async () => {
    if (isPrompting) return;
    setIsPrompting(true);
    try {
      const result = await onTriggerInstall();
      if (result === 'fallback_needed') {
        onOpenGuideModal();
      } else if (result === 'accepted') {
        onDismissBanner();
      }
    } finally {
      setIsPrompting(false);
    }
  };

  return (
    <>
      {!isInstalled && isBannerVisible && (
        <aside
          aria-label="Avviso installazione applicazione"
          data-testid="pwa-install-banner"
          className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-6 sm:bottom-5 sm:max-w-md z-40"
        >
          <div className="bg-[#221139] text-[#FFF3D6] rounded-2xl border-2 border-[#8C52FF]/60 shadow-[0_14px_34px_rgba(34,17,57,0.45)] p-3.5 sm:p-5">
            <div className="flex items-start gap-3 sm:gap-3.5">
              <div className="shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#FFF3D6] border border-[#221139] flex items-center justify-center overflow-hidden shadow-sm">
                <img
                  src="/pwa-192x192.png"
                  alt="Icona app Dirty Break"
                  className="w-8 h-8 sm:w-10 sm:h-10 object-contain"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-block text-[10px] font-extrabold uppercase tracking-widest text-[#C1FF72]">
                      App installabile
                    </span>
                    <h2 className="font-display text-xl sm:text-2xl leading-none tracking-wide text-[#FFF3D6] mt-0.5">
                      INSTALLA DIRTY BREAK
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={onDismissBanner}
                    aria-label="Chiudi avviso installazione"
                    className="shrink-0 p-1 rounded-lg text-[#FFF3D6]/70 hover:text-[#FFF3D6] hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs sm:text-sm text-[#FFF3D6]/85 mt-1 leading-snug sm:leading-relaxed">
                  Puoi installare questo sito sul telefono come app per aprire menu, prenotazioni e
                  ritiro in 1 tocco.
                </p>

                <div className="mt-2.5 sm:mt-3.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="pwa-install-btn"
                    onClick={handleInstallClick}
                    disabled={isPrompting}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#FF751F] text-[#221139] font-extrabold text-xs sm:text-sm shadow-[0_3px_0_#C04A07] hover:brightness-105 active:translate-y-0.5 transition-all disabled:opacity-60 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                    <span>{isPrompting ? 'Avvio...' : 'Installa app'}</span>
                  </button>

                  {!isDirectInstallAvailable && (
                    <button
                      type="button"
                      data-testid="pwa-guide-trigger"
                      onClick={onOpenGuideModal}
                      className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-2.5 rounded-xl border border-[#FFF3D6]/25 text-[#FFF3D6] text-xs font-bold hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <Smartphone className="w-3.5 h-3.5 text-[#C1FF72]" />
                      <span>Guida browser</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </aside>
      )}

      {showGuideModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          data-testid="pwa-guide-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#221139]/75 backdrop-blur-sm"
          onClick={onCloseGuideModal}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-[#FFF3D6] text-[#221139] border-2 border-[#221139] shadow-[0_20px_50px_rgba(34,17,57,0.45)] p-5 sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-block px-2.5 py-1 rounded-lg bg-[#8C52FF] text-[#FFF3D6] text-[11px] font-extrabold uppercase tracking-wider">
                  Installazione manuale
                </span>
                <h3
                  id="pwa-guide-title"
                  className="font-display text-3xl sm:text-4xl leading-none mt-2 text-[#221139]"
                >
                  INSTALLA DALLE IMPOSTAZIONI DEL BROWSER
                </h3>
              </div>

              <button
                type="button"
                onClick={onCloseGuideModal}
                aria-label="Chiudi indicazioni installazione"
                className="shrink-0 p-2 rounded-xl bg-[#221139]/10 hover:bg-[#221139]/20 text-[#221139] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[#221139]/80 mt-2.5 leading-relaxed">
              Il browser o dispositivo attuale non supporta l&apos;installazione diretta dal
              pulsante. Puoi ottenere esattamente lo stesso risultato seguendo questi passaggi dal
              menu del browser:
            </p>

            <div className="mt-4 flex gap-1.5 p-1 rounded-xl bg-[#221139]/10">
              {PLATFORM_TABS.map((tab) => {
                const active = selectedTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedTab(tab.id)}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#221139] text-[#FFF3D6] shadow-sm'
                        : 'text-[#221139]/75 hover:text-[#221139]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 space-y-3">
              {selectedTab === 'ios' && (
                <>
                  {platformDetails.isIosNonSafari && (
                    <div className="rounded-xl bg-[#FF751F]/15 border border-[#FF751F]/40 p-3 text-xs font-semibold text-[#221139]">
                      Suggerimento iPhone/iPad: se hai aperto il link dentro WhatsApp, Instagram o
                      un altro browser, tocca prima <strong>Apri in Safari</strong> per vedere
                      l&apos;opzione di installazione completa.
                    </div>
                  )}
                  <StepRow
                    number={1}
                    icon={<Share className="w-5 h-5 text-[#8C52FF]" />}
                    title="Tocca il pulsante Condividi"
                    description="In Safari tocca l'icona del quadrato con la freccia verso l'alto nella barra in basso (o in alto su iPad)."
                  />
                  <StepRow
                    number={2}
                    icon={<PlusSquare className="w-5 h-5 text-[#FF751F]" />}
                    title='Scegli "Aggiungi alla schermata Home"'
                    description="Scorri verso il basso il menu delle azioni finché non trovi l'opzione Aggiungi alla schermata Home."
                  />
                  <StepRow
                    number={3}
                    icon={<CheckCircle2 className="w-5 h-5 text-[#221139]" />}
                    title='Conferma con "Aggiungi"'
                    description="Tocca Aggiungi in alto a destra: l'icona di Dirty Break apparirà tra le app del tuo iPhone."
                  />
                </>
              )}

              {selectedTab === 'android' && (
                <>
                  <StepRow
                    number={1}
                    icon={<MoreVertical className="w-5 h-5 text-[#8C52FF]" />}
                    title="Apri il menu del browser (⋮ o ≡)"
                    description="Su Chrome, Edge o Samsung Internet tocca i tre puntini (⋮) in alto a destra oppure il menu (≡) in basso."
                  />
                  <StepRow
                    number={2}
                    icon={<Download className="w-5 h-5 text-[#FF751F]" />}
                    title='Tocca "Installa app" o "Aggiungi a schermata Home"'
                    description="Nel menu delle impostazioni seleziona Installa app (o Aggiungi a schermata Home se il browser usa questa dicitura)."
                  />
                  <StepRow
                    number={3}
                    icon={<CheckCircle2 className="w-5 h-5 text-[#221139]" />}
                    title='Conferma su "Installa"'
                    description="Dirty Break verrà aggiunta tra le tue applicazioni Android e funzionerà a schermo intero."
                  />
                </>
              )}

              {selectedTab === 'desktop' && (
                <>
                  <StepRow
                    number={1}
                    icon={<Monitor className="w-5 h-5 text-[#8C52FF]" />}
                    title="Usa l'icona nella barra indirizzi (Chrome / Edge)"
                    description="Clicca sull'icona dello schermo con freccia a destra nella barra degli indirizzi e premi Installa."
                  />
                  <StepRow
                    number={2}
                    icon={<MoreVertical className="w-5 h-5 text-[#FF751F]" />}
                    title="Oppure apri il menu del browser (⋮)"
                    description='Vai su ⋮ → "Trasmetti, salva e condividi" → "Installa pagina come app" (su Edge: "App → Installa questo sito come app").'
                  />
                  <StepRow
                    number={3}
                    icon={<Share className="w-5 h-5 text-[#221139]" />}
                    title="Su Safari (Mac)"
                    description='Dal menu in alto clicca su File → "Aggiungi al Dock" oppure premi il pulsante Condividi.'
                  />
                </>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={onCloseGuideModal}
                className="px-5 py-2.5 rounded-xl bg-[#221139] text-[#FFF3D6] font-extrabold text-sm hover:bg-[#30124D] transition-colors cursor-pointer"
              >
                Ho capito
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

interface StepRowProps {
  number: number;
  icon: React.ReactNode;
  title: string;
  description: string;
}

function StepRow({ number, icon, title, description }: StepRowProps) {
  return (
    <div className="flex items-start gap-3.5 rounded-2xl bg-white/80 border border-[#221139]/15 p-3.5">
      <div className="shrink-0 w-9 h-9 rounded-xl bg-[#FFF3D6] border border-[#221139]/20 flex items-center justify-center">
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-sm font-extrabold text-[#221139]">
          {number}. {title}
        </div>
        <p className="text-xs text-[#221139]/80 mt-0.5 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
