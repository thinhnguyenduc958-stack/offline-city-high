import { useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { CityScene } from './components/city/CityScene';
import { BuildingInfoPanel } from './components/interface/BuildingInfoPanel';
import { CameraControls } from './components/interface/CameraControls';
import { DistrictPanel } from './components/interface/DistrictPanel';
import { TopBar } from './components/interface/TopBar';
import { AchievementsModal, CreditsModal } from './game/ui/AchievementsCreditsModal';
import { CharacterCreatorModal } from './game/ui/CharacterCreatorModal';
import { DealershipModal } from './game/ui/DealershipModal';
import { GameHUD } from './game/ui/GameHUD';
import { InteractionModal } from './game/ui/InteractionModal';
import { InventoryModal } from './game/ui/InventoryModal';
import { MainMenu } from './game/ui/MainMenu';
import { PauseMenu } from './game/ui/PauseMenu';
import { ProgressionModal } from './game/ui/ProgressionModal';
import { QuestJournalModal } from './game/ui/QuestJournalModal';
import { QuestPanel } from './game/ui/QuestPanel';
import { SaveLoadModal } from './game/ui/SaveLoadModal';
import { SettingsModal } from './game/ui/SettingsModal';
import {
  GarageModal,
  InteriorModal,
  PropertyModal,
  ShopModal,
} from './game/ui/ShopGaragePropertyModals';
import {
  ActivitiesModal,
  ArrestOverlay,
  CriminalMissionsModal,
  FactionsModal,
  LocationServiceModal,
  TheftProgressBar,
} from './game/ui/SandboxModals';
import { SmartphoneModal } from './game/ui/SmartphoneModal';
import { WorldMapModal } from './game/ui/WorldMapModal';
import { useCityStore } from './store/cityStore';
import { useGameStore } from './store/gameStore';

export default function App() {
  const gamePhase = useGameStore((s) => s.gamePhase);
  const viewMode = useGameStore((s) => s.viewMode);
  const activeModal = useGameStore((s) => s.activeModal);
  const hudVisible = useGameStore((s) => s.settings.hudVisible);
  const setViewMode = useGameStore((s) => s.setViewMode);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      useGameStore.getState().startNewGame();
    } else {
      useGameStore.getState().refreshSaveAvailability();
    }
  }, []);

  // Advance dynamic day/night clock + periodic autosave while playing
  useEffect(() => {
    if (gamePhase !== 'playing') return;
    const tickId = window.setInterval(() => {
      useCityStore.getState().tickGameTime(1);
    }, 1000);
    const autoSaveId = window.setInterval(() => {
      useGameStore.getState().saveToSlot('autosave');
    }, 90000);
    return () => {
      window.clearInterval(tickId);
      window.clearInterval(autoSaveId);
    };
  }, [gamePhase]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      const state = useGameStore.getState();

      if (e.code === 'Escape') {
        if (state.activeModal === 'settings') state.closeSettings();
        else if (state.activeModal) state.closeModal();
        else if (state.gamePhase === 'creator') state.returnToMainMenu();
        else if (state.gamePhase === 'playing' && state.viewMode === 'map') state.setViewMode('play');
        else if (state.gamePhase === 'playing') state.pauseGame();
        else if (state.gamePhase === 'paused') state.resumeGame();
        return;
      }

      if (state.gamePhase !== 'playing' && state.gamePhase !== 'paused') return;

      if (e.code === 'KeyP' && !e.repeat) {
        if (state.gamePhase === 'playing' && !state.activeModal) state.pauseGame();
        else if (state.gamePhase === 'paused' && state.activeModal !== 'settings') state.resumeGame();
        return;
      }

      if (state.gamePhase !== 'playing') return;

      if (e.code === 'Tab') {
        e.preventDefault();
        if (state.activeModal === 'smartphone') state.closeModal();
        else state.openModal('smartphone');
        return;
      }

      if (e.code === 'KeyI' && !e.repeat) {
        if (state.activeModal === 'inventory') state.closeModal();
        else state.openModal('inventory');
        return;
      }

      if (e.code === 'KeyJ' && !e.repeat) {
        if (state.activeModal === 'quests') state.closeModal();
        else state.openModal('quests');
        return;
      }

      if (e.code === 'KeyK' && !e.repeat) {
        if (state.activeModal === 'progression') state.closeModal();
        else state.openModal('progression');
        return;
      }

      if (e.code === 'KeyG' && !e.repeat) {
        if (state.activeModal === 'activities') state.closeModal();
        else state.openModal('activities');
        return;
      }

      if (e.code === 'KeyQ' && !e.repeat) {
        if (state.activeModal === 'factions') state.closeModal();
        else state.openModal('factions');
        return;
      }

      if (e.code === 'KeyM' && !e.repeat) {
        if (state.viewMode === 'map') state.setViewMode('play');
        else if (state.activeModal === 'world_map') state.closeModal();
        else state.openModal('world_map');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showCityMap = (gamePhase === 'playing' || gamePhase === 'paused') && viewMode === 'map';
  const showPlayHud = (gamePhase === 'playing' || gamePhase === 'paused') && viewMode === 'play';

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#9db9d1]">
      {showCityMap && (
        <div className="relative z-20 flex items-center justify-between border-b border-slate-200 bg-white pr-3">
          <div className="min-w-0 flex-1">
            <TopBar />
          </div>
          <button
            type="button"
            data-testid="return-to-play-button"
            onClick={() => setViewMode('play')}
            className="ml-2 flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-amber-300" />
            Quay lại nhân vật (M)
          </button>
        </div>
      )}

      <main className="relative flex-1 overflow-hidden">
        <CityScene />

        {gamePhase === 'title' && <MainMenu />}
        {gamePhase === 'creator' && <CharacterCreatorModal />}

        {showPlayHud && (
          <>
            <GameHUD />
            {hudVisible && <QuestPanel />}
            {gamePhase === 'playing' && <InteractionModal />}
          </>
        )}

        {showCityMap && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <DistrictPanel />
            <BuildingInfoPanel />
            <CameraControls />
          </div>
        )}

        {gamePhase === 'paused' && viewMode === 'play' && !activeModal && <PauseMenu />}

        {/* V2 System Modals */}
        {activeModal === 'smartphone' && <SmartphoneModal />}
        {activeModal === 'inventory' && <InventoryModal />}
        {activeModal === 'quests' && <QuestJournalModal />}
        {activeModal === 'world_map' && <WorldMapModal />}
        {activeModal === 'shop' && <ShopModal />}
        {activeModal === 'garage' && <GarageModal />}
        {activeModal === 'dealership' && <DealershipModal />}
        {activeModal === 'property' && <PropertyModal />}
        {activeModal === 'interior' && <InteriorModal />}
        {activeModal === 'progression' && <ProgressionModal />}
        {activeModal === 'save_load' && <SaveLoadModal />}
        {activeModal === 'achievements' && <AchievementsModal />}
        {activeModal === 'credits' && <CreditsModal />}
        {activeModal === 'settings' && <SettingsModal />}

        {/* V3 Sandbox Expansion Modals & Overlays */}
        {activeModal === 'activities' && <ActivitiesModal />}
        {activeModal === 'criminal' && <CriminalMissionsModal />}
        {activeModal === 'factions' && <FactionsModal />}
        {activeModal === 'location_service' && <LocationServiceModal />}
        {gamePhase === 'playing' && <TheftProgressBar />}
        <ArrestOverlay />
      </main>
    </div>
  );
}
