import { useEffect, useState } from 'react';
import { AppTab, AppView } from './components/AppView.tsx';
import { CrmView } from './components/CrmView.tsx';
import { DishModal } from './components/DishModal.tsx';
import { Footer } from './components/Footer.tsx';
import { MainView, Navbar } from './components/Navbar.tsx';
import { OfflineIndicator } from './components/OfflineIndicator.tsx';
import { PWAInstallBanner } from './components/PWAInstallBanner.tsx';
import { WebsiteView } from './components/WebsiteView.tsx';
import { CampusId, Dish } from './data/menuData.ts';
import { usePWAInstall } from './hooks/usePWAInstall.ts';
import { AgeBracket, AttendanceType } from './lib/crmModel.ts';
import {
  activatePassSessione,
  cancelReservation,
  chooseCampus,
  confirmPickup,
  createInitialState,
  DemoState,
  expirePassSessione,
  expireReservationIfNeeded,
  joinPrimaFila,
  loadStateFromStorage,
  markAllNotificationsRead,
  recordEvent,
  reserveDish,
  restockCampus,
  saveStateToStorage,
} from './lib/dirtyBreakLogic.ts';

export default function App() {
  const [state, setState] = useState<DemoState>(() => loadStateFromStorage());
  const [currentView, setCurrentView] = useState<MainView>('site');
  const [activeTab, setActiveTab] = useState<AppTab>('menu');
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [now, setNow] = useState<number>(() => Date.now());
  const [isInstallBannerVisible, setIsInstallBannerVisible] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('db_pwa_banner_dismissed') !== '1';
    } catch {
      return true;
    }
  });
  const [showInstallGuideModal, setShowInstallGuideModal] = useState(false);

  const {
    isInstalled,
    isDirectInstallAvailable,
    isOnline,
    platformDetails,
    triggerInstall,
  } = usePWAInstall();

  // Persist demo state locally
  useEffect(() => {
    saveStateToStorage(state);
  }, [state]);

  // Live 1-second timer for reservation countdown (15m standard / 30m Pass Sessione) and auto-expiry
  useEffect(() => {
    if (state.order?.status !== 'riservato') return;
    const interval = window.setInterval(() => {
      const currentNow = Date.now();
      setNow(currentNow);
      setState((prev) => {
        const next = expireReservationIfNeeded(prev, currentNow);
        return next === prev ? prev : next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [state.order?.status]);

  const scrollToSection = (id: string) => {
    window.setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 40);
  };

  const handleNavigate = (view: MainView, anchor?: string) => {
    setCurrentView(view);
    if (view === 'app') {
      setState((prev) => {
        if (prev.events.some((e) => e.event === 'app_aperta')) return prev;
        return recordEvent(prev, 'app_aperta', 'Accesso alla demo interattiva');
      });
    }
    if (anchor) {
      scrollToSection(anchor);
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  const handleOpenDish = (dish: Dish) => {
    setState((prev) => recordEvent(prev, 'piatto_visualizzato', dish.name));
    setSelectedDish(dish);
  };

  const handleGoToApp = (tab: AppTab = 'menu', dish?: Dish) => {
    setCurrentView('app');
    setActiveTab(tab);
    setState((prev) => {
      if (prev.events.some((e) => e.event === 'app_aperta')) return prev;
      return recordEvent(prev, 'app_aperta', 'Accesso alla demo interattiva');
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (dish) {
      handleOpenDish(dish);
    }
  };

  const handleJoinPrimaFila = (
    campus: CampusId,
    fasciaEta: AgeBracket = state.fasciaEta,
    tipoDiFrequentazione: AttendanceType = state.tipoDiFrequentazione
  ) => {
    setState((prev) => joinPrimaFila(prev, campus, fasciaEta, tipoDiFrequentazione));
  };

  const handleChooseCampus = (campus: CampusId) => {
    setState((prev) => chooseCampus(prev, campus).state);
  };

  const handleReserve = (dishId: string) => {
    const currentNow = Date.now();
    setNow(currentNow);
    const result = reserveDish(state, dishId, currentNow);
    setState(result.state);
    setSelectedDish(null);
    if (!result.error || result.error === 'active_reservation') {
      setCurrentView('app');
      setActiveTab('order');
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  const handleConfirmPickup = () => {
    const currentNow = Date.now();
    setNow(currentNow);
    setState((prev) => confirmPickup(prev, currentNow).state);
  };

  const handleCancelReservation = () => {
    setState((prev) => cancelReservation(prev, Date.now()).state);
  };

  const handleActivatePass = () => {
    setState((prev) => activatePassSessione(prev));
  };

  const handleExpirePass = () => {
    setState((prev) => expirePassSessione(prev));
  };

  const handleRestock = () => {
    setState((prev) => restockCampus(prev));
  };

  const handleMarkAllRead = () => {
    setState((prev) => markAllNotificationsRead(prev));
  };

  const handleResetDemo = () => {
    const fresh = createInitialState();
    setState(fresh);
    setSelectedDish(null);
    setActiveTab('menu');
    setNow(Date.now());
  };

  const handleDismissInstallBanner = () => {
    setIsInstallBannerVisible(false);
    try {
      sessionStorage.setItem('db_pwa_banner_dismissed', '1');
    } catch {
      // ignore storage failure in private modes
    }
  };

  const handleRequestInstallFromFooter = async () => {
    const result = await triggerInstall();
    if (result === 'fallback_needed') {
      setShowInstallGuideModal(true);
    }
  };

  const unreadNotifications = state.notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF3D6] text-[#221139]">
      <OfflineIndicator isOnline={isOnline} />
      <Navbar
        currentView={currentView}
        unreadNotifications={unreadNotifications}
        hasActiveOrder={state.order?.status === 'riservato'}
        onNavigate={handleNavigate}
        onOpenNotifications={() => {
          setCurrentView('app');
          setActiveTab('notifications');
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
      />

      <main className="flex-1">
        {currentView === 'site' && (
          <WebsiteView
            state={state}
            onGoToApp={handleGoToApp}
            onOpenDish={(dish) => handleGoToApp('menu', dish)}
            onJoinPrimaFila={handleJoinPrimaFila}
            onScrollToSection={scrollToSection}
          />
        )}

        {currentView === 'app' && (
          <AppView
            state={state}
            activeTab={activeTab}
            now={now}
            onChangeTab={setActiveTab}
            onChooseCampus={handleChooseCampus}
            onOpenDish={handleOpenDish}
            onConfirmPickup={handleConfirmPickup}
            onCancelReservation={handleCancelReservation}
            onActivatePass={handleActivatePass}
            onExpirePass={handleExpirePass}
            onRestock={handleRestock}
            onMarkAllRead={handleMarkAllRead}
            onNavigateView={handleNavigate}
            onResetDemo={handleResetDemo}
          />
        )}

        {currentView === 'crm' && (
          <CrmView
            state={state}
            onUpdateCrm={(updater) =>
              setState((prev) => ({
                ...prev,
                crm: updater(prev.crm),
              }))
            }
            onResetDemo={handleResetDemo}
          />
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onResetDemo={handleResetDemo}
        showInstallButton={!isInstalled}
        hasFloatingBanner={!isInstalled && isInstallBannerVisible}
        onRequestInstall={handleRequestInstallFromFooter}
      />

      <PWAInstallBanner
        isInstalled={isInstalled}
        isDirectInstallAvailable={isDirectInstallAvailable}
        isBannerVisible={isInstallBannerVisible}
        showGuideModal={showInstallGuideModal}
        platformDetails={platformDetails}
        onTriggerInstall={triggerInstall}
        onDismissBanner={handleDismissInstallBanner}
        onOpenGuideModal={() => setShowInstallGuideModal(true)}
        onCloseGuideModal={() => setShowInstallGuideModal(false)}
      />

      <DishModal
        dish={selectedDish}
        state={state}
        onClose={() => setSelectedDish(null)}
        onReserve={handleReserve}
        onActivatePass={() => {
          handleActivatePass();
        }}
        onRestock={handleRestock}
        onGoToOrder={() => {
          setCurrentView('app');
          setActiveTab('order');
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
      />
    </div>
  );
}
