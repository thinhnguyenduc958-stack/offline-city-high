import { create } from 'zustand';
import { DISTRICTS } from '../data/districts';
import { NPCS } from '../data/npcData';
import {
  INITIAL_PLAYER_STATS,
  PLAYER_SPAWN_POSITION,
  PLAYER_SPAWN_YAW,
  type PlayerStats,
} from '../data/playerData';
import { createInitialQuest, type QuestData } from '../data/questData';
import { DEFAULT_APPEARANCE } from '../game/data/appearanceData';
import { INITIAL_INVENTORY, ITEM_MAP } from '../game/data/itemsData';
import {
  createInitialQuestsV2,
  createInitialWorldEvents,
} from '../game/data/questsDialogueData';
import { DEFAULT_SETTINGS } from '../game/data/settingsData';
import {
  ACHIEVEMENTS_CATALOG,
  FURNITURE_CATALOG,
  JOB_ROLES,
  PROPERTIES_CATALOG,
  SHOWROOM_DELIVERY_POS,
  SHOWROOM_DELIVERY_YAW,
  SHOWROOM_ENTRANCE_POS,
  SHOWROOM_INTERIOR_ORIGIN,
  VEHICLES_CATALOG,
} from '../game/data/worldCatalogData';
import {
  createInitialNPCState,
  type NPCRuntimeState,
} from '../game/npc/NPCBehavior';
import {
  applyRewards,
  evaluateMovementQuestProgress,
  markObjectiveComplete,
} from '../game/quests/QuestSystem';
import { audioSystem } from '../game/systems/AudioSystem';
import { computeGameplayModifiers } from '../game/systems/ProgressionSystem';
import {
  deleteSaveSlot,
  findMostRecentSaveSlot,
  hasAnySave,
  listSaveSlots,
  readLegacyV1Save,
  readSaveSlot,
  writeSaveSlot,
  type SaveSlotDataV2,
  type SaveSlotId,
  type SaveSlotSummary,
} from '../game/systems/SaveSystem';
import type { VehiclePhysicsState } from '../game/systems/VehicleSystem';
import { WEATHER_LABELS } from '../game/systems/WeatherDayNightSystem';
import {
  CITY_LOCATIONS,
  COLLECTIBLES_CATALOG,
  CRIMINAL_MISSIONS,
  DELIVERY_JOBS,
  DRIVING_CHALLENGES,
  INITIAL_POLICE_UNITS,
  INITIAL_TRAFFIC_VEHICLES,
  POLICE_JAIL_RELEASE_POS,
  STREET_RACES,
  TAXI_FARES,
  addWantedHeat,
  calculateJailFine,
  canStealVehicle,
  computeFactionLevel,
  createInitialCriminalProgress,
  createInitialFactions,
  createInitialSandboxState,
  createInitialWantedState,
  getTheftDuration,
  stepArrestMeter,
  stepPoliceUnitAI,
  stepRaceOpponents,
  stepWantedSystem,
  type SandboxRuntimeState,
} from './sandboxActions';
import type {
  ActiveActivityState,
  ActiveTheftState,
  ActivityKind,
  ArrestOverlayState,
  CriminalMissionProgress,
  FactionId,
  FactionReputationState,
  PoliceUnitState,
  StolenVehicleRecord,
  TrafficVehicleState,
  WantedState,
} from '../game/types/sandboxTypes';
import type {
  ActiveModalV2,
  BankTransaction,
  CameraMode,
  CareerState,
  CharacterAppearance,
  DialogueChoice,
  EquippedItems,
  FurnitureId,
  GamePhase,
  GameSettings,
  InventoryEntry,
  MessageEntry,
  NPCRelationship,
  NotificationEntry,
  OwnedVehicleState,
  PlayerAnimState,
  PropertyOwnership,
  QualityPreset,
  QuestDefinitionV2,
  SkillCategory,
  SkillTreeState,
  SmartphoneApp,
  ViewMode,
  WeatherType,
  WorldEvent,
} from '../game/types/gameTypes';
import type { InteractableTarget } from '../game/world/InteractionSystem';
import { getGroundHeightAt } from '../game/world/WorldCollision';
import type { DistrictId } from '../types/city';
import { useCityStore } from './cityStore';
import { formatGameTime, formatNumberVi } from '../utils/cityLogic';

export type { GamePhase, ViewMode, CameraMode, PlayerAnimState };
export type ActiveModal = ActiveModalV2;

export interface PlayerRuntimeState {
  x: number;
  y: number;
  z: number;
  yaw: number;
  vx: number;
  vy: number;
  vz: number;
  speed: number;
  isGrounded: boolean;
  isSprinting: boolean;
  landingTimer: number;
  animState: PlayerAnimState;
  distanceTraveled: number;
  cameraYaw: number;
  cameraPitch: number;
  cameraDistance: number;
  spawnVersion: number;
}

export const playerRuntime: PlayerRuntimeState = {
  x: PLAYER_SPAWN_POSITION[0],
  y: getGroundHeightAt(PLAYER_SPAWN_POSITION[0], PLAYER_SPAWN_POSITION[2]),
  z: PLAYER_SPAWN_POSITION[2],
  yaw: PLAYER_SPAWN_YAW,
  vx: 0,
  vy: 0,
  vz: 0,
  speed: 0,
  isGrounded: true,
  isSprinting: false,
  landingTimer: 0,
  animState: 'idle',
  distanceTraveled: 0,
  cameraYaw: PLAYER_SPAWN_YAW,
  cameraPitch: 0.16,
  cameraDistance: 8.2,
  spawnVersion: 0,
};

export const vehicleRuntime: VehiclePhysicsState = {
  x: 6.4,
  y: 0.04,
  z: -16.4,
  yaw: -Math.PI / 2,
  speed: 0,
  steerAngle: 0,
  fuel: 100,
  condition: 100,
};

export const npcRuntimeMap: Record<string, NPCRuntimeState> = {};
export function resetNpcRuntime(): void {
  for (const npc of NPCS) {
    npcRuntimeMap[npc.id] = createInitialNPCState(npc);
  }
}
resetNpcRuntime();

export function resetPlayerRuntime(): void {
  const groundY = getGroundHeightAt(PLAYER_SPAWN_POSITION[0], PLAYER_SPAWN_POSITION[2]);
  playerRuntime.x = PLAYER_SPAWN_POSITION[0];
  playerRuntime.y = groundY;
  playerRuntime.z = PLAYER_SPAWN_POSITION[2];
  playerRuntime.yaw = PLAYER_SPAWN_YAW;
  playerRuntime.vx = 0;
  playerRuntime.vy = 0;
  playerRuntime.vz = 0;
  playerRuntime.speed = 0;
  playerRuntime.isGrounded = true;
  playerRuntime.isSprinting = false;
  playerRuntime.landingTimer = 0;
  playerRuntime.animState = 'idle';
  playerRuntime.distanceTraveled = 0;
  playerRuntime.cameraYaw = PLAYER_SPAWN_YAW;
  playerRuntime.cameraPitch = 0.16;
  playerRuntime.cameraDistance = 8.2;
  playerRuntime.spawnVersion += 1;
}

export function getDistrictIdAt(x: number, z: number): DistrictId {
  if (z < -18) return x < 18 ? 'business' : 'technology';
  if (z > 18) return x < -18 ? 'commercial' : 'residential';
  if (x < -18) return 'commercial';
  if (x > 18) return 'technology';
  return 'recreation';
}

export function getDistrictNameAt(x: number, z: number): string {
  const id = getDistrictIdAt(x, z);
  const found = DISTRICTS.find((d) => d.id === id);
  if (id === 'recreation') return 'Khu Giải Trí · Công Viên Trung Tâm';
  return found ? found.name : 'Thành phố Skyline';
}

function createInitialRelationships(): Record<string, NPCRelationship> {
  const map: Record<string, NPCRelationship> = {};
  for (const npc of NPCS) {
    map[npc.id] = {
      npcId: npc.id,
      friendship: npc.isQuestGiver ? 15 : 5,
      professional: npc.isQuestGiver ? 20 : 5,
      conversations: 0,
    };
  }
  return map;
}

function createInitialMessages(): MessageEntry[] {
  return [
    {
      id: 'msg-welcome-1',
      senderId: 'npc-receptionist',
      senderName: 'Lễ tân Mai Anh',
      text: 'Chào mừng bạn tới Skyline! Khi rảnh hãy ghé Nhà Tiếp Đón trước Trụ Sở Chính để nhận thẻ nhân viên và thưởng chào mừng nhé.',
      timestamp: '09:30',
      read: false,
    },
    {
      id: 'msg-ai-1',
      senderId: 'npc-ai-researcher',
      senderName: 'Tiến sĩ Linh',
      text: 'Viện AI Nova đang có triển lãm công nghệ hôm nay ở Khu Công Nghệ. Mời bạn ghé thăm!',
      timestamp: '09:31',
      read: false,
    },
  ];
}

function createInitialCareer(): CareerState {
  return {
    currentJobId: null,
    performance: 50,
    shiftsCompleted: 0,
    promotions: 0,
    shiftReady: true,
    activeShiftDistrictId: null,
  };
}

function createInitialSkills(): SkillTreeState {
  return {
    business: 0,
    technology: 0,
    communication: 0,
    driving: 0,
    lifestyle: 0,
    pointsAvailable: 1,
  };
}

function createInitialEquipped(): EquippedItems {
  return {
    outfit: 'outfit-casual-navy',
    accessory: 'acc-backpack',
  };
}

function syncBodyState(phase: GamePhase): void {
  if (typeof document !== 'undefined') {
    document.body.dataset.state = phase === 'creator' ? 'playing' : phase;
    document.body.dataset.phase = phase;
  }
}

function syncLegacyWelcomeQuest(quests: QuestDefinitionV2[]): QuestData {
  const w = quests.find((q) => q.id === 'quest-welcome');
  if (!w) return createInitialQuest();
  return {
    id: w.id,
    title: w.title,
    description: w.description,
    rewardMoney: w.rewardMoney,
    rewardXp: w.rewardXp,
    completed: w.status === 'completed',
    rewardClaimed: w.rewardClaimed,
    objectives: w.objectives.map((o) => ({
      id: o.id as QuestData['objectives'][number]['id'],
      label: o.label,
      completed: o.completed,
    })),
  };
}

function nowTimeLabel(): string {
  return formatGameTime(useCityStore.getState().gameTimeMinutes);
}

let toastTimer: number | null = null;
let cameraResetCounter = 0;
let idCounter = 1;
const nextId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${idCounter++}`;

interface GameState {
  // Core phase & view
  gamePhase: GamePhase;
  viewMode: ViewMode;
  activeModal: ActiveModalV2;
  modalTarget: InteractableTarget | null;
  settingsReturnTo: GamePhase | null;
  smartphoneApp: SmartphoneApp;
  cameraResetVersion: number;
  hasSaveData: boolean;

  // Player & Identity
  appearance: CharacterAppearance;
  playerStats: PlayerStats;
  bankBalance: number;
  reputation: number;
  transactions: BankTransaction[];

  // Inventory & Equipment
  inventory: InventoryEntry[];
  equipped: EquippedItems;

  // Quests & Social
  quest: QuestData; // legacy mirror for welcome quest
  quests: QuestDefinitionV2[];
  relationships: Record<string, NPCRelationship>;
  messages: MessageEntry[];

  // Career, Property, Vehicles
  career: CareerState;
  properties: PropertyOwnership[];
  activePropertyId: string | null;
  ownedVehicles: OwnedVehicleState[];
  activeVehicleId: string | null;
  pendingDeliveryVehicleId: string | null;
  isDriving: boolean;
  vehicleHud: { speed: number; fuel: number; condition: number };
  inShowroomInterior: boolean;
  dealershipInitialVehicleId: string | null;
  savedExteriorPose: {
    x: number;
    y: number;
    z: number;
    yaw: number;
    cameraYaw: number;
    cameraPitch: number;
  } | null;

  // World & Progression
  weather: WeatherType;
  weatherLabel: string;
  currentDistrictName: string;
  exploredDistricts: DistrictId[];
  worldEvents: WorldEvent[];
  waypoint: { x: number; z: number; label: string } | null;
  skills: SkillTreeState;
  unlockedAchievements: string[];

  // Settings & UX
  settings: GameSettings;
  cameraMode: CameraMode;
  horizontalSensitivity: number;
  verticalSensitivity: number;
  activePrompt: InteractableTarget | null;
  toastMessage: string | null;
  notifications: NotificationEntry[];
  tutorialDismissed: boolean;
  tutorialIndex: number;

  // Actions: flow
  openCharacterCreator: () => void;
  setAppearance: (patch: Partial<CharacterAppearance>) => void;
  startNewGame: (customAppearance?: CharacterAppearance) => void;
  continueGame: () => boolean;
  pauseGame: () => void;
  resumeGame: () => void;
  returnToMainMenu: () => void;
  setViewMode: (mode: ViewMode) => void;
  openModal: (modal: ActiveModalV2, target?: InteractableTarget | null) => void;
  closeModal: () => void;
  setSmartphoneApp: (app: SmartphoneApp) => void;
  openSettings: (returnPhase: GamePhase) => void;
  closeSettings: () => void;

  // Actions: settings & camera
  updateSettings: (patch: Partial<GameSettings>) => void;
  applyQualityPreset: (preset: QualityPreset) => void;
  setCameraMode: (mode: CameraMode) => void;
  setSensitivity: (horizontal: number, vertical: number) => void;
  resetCameraBehindPlayer: () => void;

  // Actions: save/load
  saveGame: (slotId?: SaveSlotId) => boolean;
  saveToSlot: (slotId: SaveSlotId) => boolean;
  loadFromSlot: (slotId: SaveSlotId) => boolean;
  deleteSlot: (slotId: SaveSlotId) => void;
  getSaveSlots: () => SaveSlotSummary[];
  refreshSaveAvailability: () => void;

  // Actions: world/movement/interaction
  setActivePrompt: (target: InteractableTarget | null) => void;
  interactWithCurrent: () => void;
  updateFromMovement: (x: number, z: number, distanceTraveled: number) => void;
  drainNeeds: (deltaSeconds: number, isSprinting: boolean, isMoving: boolean) => void;
  setWeather: (weather: WeatherType) => void;
  setWaypoint: (wp: { x: number; z: number; label: string } | null) => void;
  claimWorldEvent: (eventId: string) => void;

  // Actions: inventory & shop
  addItem: (itemId: string, qty?: number) => void;
  useItem: (itemId: string) => void;
  equipItem: (itemId: string) => void;
  unequipSlot: (slot: 'outfit' | 'accessory') => void;
  dropItem: (itemId: string) => void;
  buyItem: (itemId: string) => boolean;

  // Actions: quests & dialogue
  completeQuestObjective: (questId: string, objectiveId: string) => void;
  claimQuestReward: (questId: string) => void;
  retryQuest: (questId: string) => void;
  completeReceptionistTalkAndReward: () => void;
  applyDialogueChoice: (npcId: string, choice: DialogueChoice) => void;
  sendMessage: (recipientId: string, text: string) => void;
  markMessagesRead: () => void;

  // Actions: economy & career
  addCash: (amount: number, description: string) => void;
  spendCash: (amount: number, description: string) => boolean;
  depositMoney: (amount: number) => boolean;
  withdrawMoney: (amount: number) => boolean;
  applyForJob: (jobId: string, passedInterview: boolean) => boolean;
  completeWorkShift: () => boolean;
  requestPromotion: () => boolean;

  // Actions: property & furniture
  rentProperty: (propertyId: string) => boolean;
  buyProperty: (propertyId: string) => boolean;
  enterProperty: (propertyId: string) => void;
  toggleFurniture: (propertyId: string, furnitureId: FurnitureId) => void;
  restInProperty: () => void;

  // Actions: vehicles & dealership
  buyVehicle: (vehicleId: string, color?: string) => boolean;
  purchaseVehicleWithDelivery: (vehicleId: string, color?: string) => boolean;
  deliverVehicleToLot: (vehicleId: string) => void;
  enterShowroom: () => void;
  exitShowroom: () => void;
  openDealership: (vehicleId?: string | null) => void;
  selectActiveVehicle: (vehicleId: string) => void;
  paintVehicle: (vehicleId: string, color: string) => void;
  refuelVehicle: (vehicleId: string) => boolean;
  repairVehicle: (vehicleId: string) => boolean;
  toggleDriving: () => void;
  summonVehicle: () => void;
  syncVehicleHud: (speed: number, fuel: number, condition: number) => void;

  // Actions: skills, achievements, UX
  upgradeSkill: (category: SkillCategory) => boolean;
  evaluateAchievements: () => void;
  showToast: (message: string, durationMs?: number) => void;
  pushNotification: (title: string, body: string, kind?: NotificationEntry['kind']) => void;
  dismissNotification: (id: string) => void;
  nextTutorial: () => void;
  dismissTutorials: () => void;

  // V3 Sandbox State
  trafficVehicles: TrafficVehicleState[];
  policeUnits: PoliceUnitState[];
  wanted: WantedState;
  activeTheft: ActiveTheftState | null;
  arrestOverlay: ArrestOverlayState | null;
  stolenRecords: StolenVehicleRecord[];
  activeActivity: ActiveActivityState | null;
  completedActivities: string[];
  collectiblesFound: string[];
  criminalMissions: Record<string, CriminalMissionProgress>;
  factions: FactionReputationState;
  activeLocationId: string | null;

  // V3 Sandbox Actions
  attemptStealVehicle: (trafficId: string) => void;
  cancelTheft: () => void;
  completeTheft: (trafficId: string) => void;
  triggerWantedEvent: (heatDelta: number, reason: string, x?: number, z?: number) => void;
  clearWantedAtPolice: () => boolean;
  executeArrest: () => void;
  dismissArrestOverlay: () => void;
  payImpoundFee: (vehicleId?: string) => boolean;
  clearStolenFlag: (vehicleId: string) => boolean;
  addFactionRep: (faction: FactionId, delta: number) => void;
  startActivity: (kind: ActivityKind, defId: string) => void;
  cancelActivity: () => void;
  collectItem: (collectibleId: string) => void;
  startCriminalMission: (missionId: string) => void;
  abandonCriminalMission: (missionId: string) => void;
  openLocation: (locationId: string) => void;
  performLocationService: (locationId: string, serviceId: string) => void;
  stepSandbox: (dt: number) => void;
}

export const useGameStore = create<GameState>((set, get) => {
  const initialDistrict = getDistrictNameAt(PLAYER_SPAWN_POSITION[0], PLAYER_SPAWN_POSITION[2]);
  const initialQuests = createInitialQuestsV2();

  syncBodyState('title');

  const grantXpAndMoney = (moneyDelta: number, xpDelta: number, reason: string) => {
    const state = get();
    const mods = computeGameplayModifiers(state.skills, state.equipped);
    const actualXp = xpDelta > 0 ? Math.round(xpDelta * mods.xpMultiplier) : 0;
    const { stats, leveledUp } = applyRewards(state.playerStats, moneyDelta, actualXp);
    const nextSkills = leveledUp
      ? {
          ...state.skills,
          pointsAvailable: state.skills.pointsAvailable + (stats.level - state.playerStats.level),
        }
      : state.skills;
    const nextTx =
      moneyDelta !== 0
        ? [
            {
              id: nextId('tx'),
              type: (moneyDelta > 0 ? 'income' : 'expense') as BankTransaction['type'],
              amount: Math.abs(moneyDelta),
              description: reason,
              timestamp: nowTimeLabel(),
            },
            ...state.transactions,
          ].slice(0, 40)
        : state.transactions;

    set({ playerStats: stats, skills: nextSkills, transactions: nextTx });
    if (leveledUp) {
      audioSystem.playReward();
      get().pushNotification(
        `Lên cấp ${stats.level}!`,
        'Bạn nhận được +1 điểm Kỹ năng. Nhấn K để nâng cấp!',
        'reward',
      );
    }
    return { stats, leveledUp, actualXp };
  };

  return {
    gamePhase: 'title',
    viewMode: 'play',
    activeModal: null,
    modalTarget: null,
    settingsReturnTo: null,
    smartphoneApp: 'home',
    cameraResetVersion: 0,
    hasSaveData: typeof window !== 'undefined' ? hasAnySave() : false,

    appearance: { ...DEFAULT_APPEARANCE },
    playerStats: { ...INITIAL_PLAYER_STATS },
    bankBalance: 1500,
    reputation: 10,
    transactions: [
      {
        id: 'tx-init',
        type: 'income',
        amount: 5000,
        description: 'Vốn khởi đầu tại thành phố Skyline',
        timestamp: '09:30',
      },
    ],

    inventory: [...INITIAL_INVENTORY],
    equipped: createInitialEquipped(),

    quest: syncLegacyWelcomeQuest(initialQuests),
    quests: initialQuests,
    relationships: createInitialRelationships(),
    messages: createInitialMessages(),

    career: createInitialCareer(),
    properties: [],
    activePropertyId: null,
    ownedVehicles: [],
    activeVehicleId: null,
    pendingDeliveryVehicleId: null,
    isDriving: false,
    vehicleHud: { speed: 0, fuel: 100, condition: 100 },
    inShowroomInterior: false,
    dealershipInitialVehicleId: null,
    savedExteriorPose: null,

    weather: 'clear',
    weatherLabel: WEATHER_LABELS.clear,
    currentDistrictName: initialDistrict,
    exploredDistricts: ['business'],
    worldEvents: createInitialWorldEvents(),
    waypoint: { x: 7.2, z: -24.5, label: 'Lễ tân Mai Anh' },
    skills: createInitialSkills(),
    unlockedAchievements: [],

    settings: { ...DEFAULT_SETTINGS },
    cameraMode: DEFAULT_SETTINGS.cameraMode,
    horizontalSensitivity: DEFAULT_SETTINGS.horizontalSensitivity,
    verticalSensitivity: DEFAULT_SETTINGS.verticalSensitivity,
    activePrompt: null,
    toastMessage: null,
    notifications: [],
    tutorialDismissed: false,
    tutorialIndex: 0,

    ...createInitialSandboxState(),

    // ================= FLOW =================
    openCharacterCreator: () => {
      audioSystem.playUiClick();
      resetPlayerRuntime();
      syncBodyState('creator');
      set({
        gamePhase: 'creator',
        viewMode: 'play',
        activeModal: null,
        modalTarget: null,
      });
    },

    setAppearance: (patch) => {
      set((state) => ({
        appearance: { ...state.appearance, ...patch },
        playerStats: patch.name ? { ...state.playerStats, name: patch.name } : state.playerStats,
      }));
    },

    startNewGame: (customAppearance) => {
      audioSystem.playUiClick();
      resetPlayerRuntime();
      resetNpcRuntime();
      const appearance = customAppearance ?? get().appearance;
      const quests = createInitialQuestsV2();
      syncBodyState('playing');
      useCityStore.setState({ gameTimeMinutes: 9 * 60 + 30 });

      set({
        gamePhase: 'playing',
        viewMode: 'play',
        activeModal: null,
        modalTarget: null,
        settingsReturnTo: null,
        smartphoneApp: 'home',
        appearance,
        playerStats: { ...INITIAL_PLAYER_STATS, name: appearance.name || 'Người chơi' },
        bankBalance: 1500,
        reputation: 10,
        transactions: [
          {
            id: nextId('tx'),
            type: 'income',
            amount: 5000,
            description: 'Vốn khởi đầu tại thành phố Skyline',
            timestamp: '09:30',
          },
        ],
        inventory: (() => {
          const starter = [...INITIAL_INVENTORY];
          const outfitItemId = `outfit-${appearance.outfitId.replace(/_/g, '-')}`;
          const accItemId = appearance.accessory === 'none' ? null : `acc-${appearance.accessory}`;
          if (ITEM_MAP[outfitItemId] && !starter.some((it) => it.itemId === outfitItemId)) {
            starter.push({ itemId: outfitItemId, quantity: 1 });
          }
          if (accItemId && ITEM_MAP[accItemId] && !starter.some((it) => it.itemId === accItemId)) {
            starter.push({ itemId: accItemId, quantity: 1 });
          }
          return starter;
        })(),
        equipped: {
          outfit: `outfit-${appearance.outfitId.replace(/_/g, '-')}`,
          accessory: appearance.accessory === 'none' ? null : `acc-${appearance.accessory}`,
        },
        quests,
        quest: syncLegacyWelcomeQuest(quests),
        relationships: createInitialRelationships(),
        messages: createInitialMessages(),
        career: createInitialCareer(),
        properties: [],
        activePropertyId: null,
        ownedVehicles: [],
        activeVehicleId: null,
        pendingDeliveryVehicleId: null,
        isDriving: false,
        inShowroomInterior: false,
        dealershipInitialVehicleId: null,
        savedExteriorPose: null,
        weather: 'clear',
        weatherLabel: WEATHER_LABELS.clear,
        currentDistrictName: getDistrictNameAt(playerRuntime.x, playerRuntime.z),
        exploredDistricts: ['business'],
        worldEvents: createInitialWorldEvents(),
        waypoint: { x: 7.2, z: -24.5, label: 'Lễ tân Mai Anh' },
        skills: createInitialSkills(),
        unlockedAchievements: [],
        notifications: [],
        tutorialIndex: 0,
        tutorialDismissed: false,
        ...createInitialSandboxState(),
      });

      get().showToast('Chào mừng đến thành phố mới! Hãy đi đến Trụ Sở Chính Tập Đoàn.', 3600);
    },

    continueGame: () => {
      audioSystem.playUiClick();
      const latestV2 = findMostRecentSaveSlot();
      if (latestV2) {
        return get().loadFromSlot(latestV2.slotId);
      }
      const legacy = readLegacyV1Save();
      if (legacy) {
        get().startNewGame();
        playerRuntime.x = legacy.player.x;
        playerRuntime.y = legacy.player.y || getGroundHeightAt(legacy.player.x, legacy.player.z);
        playerRuntime.z = legacy.player.z;
        playerRuntime.yaw = legacy.player.yaw || 0;
        set({ playerStats: { ...INITIAL_PLAYER_STATS, ...legacy.stats } });
        get().showToast('Đã khôi phục bản lưu cũ (V1) sang phiên bản V2.', 2800);
        return true;
      }
      get().showToast('Chưa có dữ liệu lưu nào.');
      set({ hasSaveData: false });
      return false;
    },

    pauseGame: () => {
      const { gamePhase, activeModal } = get();
      if (gamePhase !== 'playing') return;
      if (activeModal) {
        set({ activeModal: null, modalTarget: null, settingsReturnTo: null });
        return;
      }
      audioSystem.setEngineRunning(false);
      audioSystem.playUiClick();
      syncBodyState('paused');
      set({ gamePhase: 'paused' });
    },

    resumeGame: () => {
      audioSystem.playUiClick();
      syncBodyState('playing');
      set({
        gamePhase: 'playing',
        activeModal: null,
        modalTarget: null,
        settingsReturnTo: null,
      });
    },

    returnToMainMenu: () => {
      audioSystem.setEngineRunning(false);
      audioSystem.playUiClick();
      syncBodyState('title');
      set({
        gamePhase: 'title',
        viewMode: 'play',
        activeModal: null,
        modalTarget: null,
        settingsReturnTo: null,
        activePrompt: null,
        isDriving: false,
        hasSaveData: hasAnySave(),
      });
    },

    setViewMode: (mode) => {
      audioSystem.playUiClick();
      set({
        viewMode: mode,
        activePrompt: mode === 'map' ? null : get().activePrompt,
        activeModal: mode === 'map' ? null : get().activeModal,
        modalTarget: mode === 'map' ? null : get().modalTarget,
      });
      if (mode === 'play' && get().gamePhase === 'paused') {
        syncBodyState('playing');
        set({ gamePhase: 'playing' });
      }
    },

    openModal: (modal, target = null) => {
      audioSystem.playUiClick();
      set({ activeModal: modal, modalTarget: target });
      if (modal === 'smartphone') {
        get().markMessagesRead();
      }
    },

    closeModal: () => {
      audioSystem.playUiClick();
      set({ activeModal: null, modalTarget: null, settingsReturnTo: null });
    },

    setSmartphoneApp: (smartphoneApp) => {
      audioSystem.playUiClick();
      set({ smartphoneApp });
      if (smartphoneApp === 'messages') get().markMessagesRead();
    },

    openSettings: (returnPhase) => {
      audioSystem.playUiClick();
      set({ activeModal: 'settings', settingsReturnTo: returnPhase });
    },

    closeSettings: () => {
      audioSystem.playUiClick();
      set({ activeModal: null, settingsReturnTo: null });
    },

    // ================= SETTINGS =================
    updateSettings: (patch) => {
      const next = { ...get().settings, ...patch };
      audioSystem.syncSettings(next);
      set({
        settings: next,
        cameraMode: next.cameraMode,
        horizontalSensitivity: next.horizontalSensitivity,
        verticalSensitivity: next.verticalSensitivity,
      });
    },

    applyQualityPreset: (preset) => {
      const presetMap: Record<QualityPreset, Partial<GameSettings>> = {
        low: { shadowQuality: 'off', resolutionScale: 0.85, antialiasing: false },
        medium: { shadowQuality: 'medium', resolutionScale: 1.0, antialiasing: true },
        high: { shadowQuality: 'high', resolutionScale: 1.25, antialiasing: true },
      };
      get().updateSettings({ qualityPreset: preset, ...presetMap[preset] });
    },

    setCameraMode: (cameraMode) => get().updateSettings({ cameraMode }),

    setSensitivity: (horizontal, vertical) =>
      get().updateSettings({
        horizontalSensitivity: Math.max(0.3, Math.min(2.5, horizontal)),
        verticalSensitivity: Math.max(0.3, Math.min(2.5, vertical)),
      }),

    resetCameraBehindPlayer: () => {
      cameraResetCounter += 1;
      playerRuntime.cameraYaw = playerRuntime.yaw;
      playerRuntime.cameraPitch = 0.16;
      playerRuntime.cameraDistance = get().settings.cameraDistance;
      set({ cameraResetVersion: cameraResetCounter });
    },

    // ================= SAVE / LOAD =================
    saveGame: (slotId = 'slot-1') => get().saveToSlot(slotId),

    saveToSlot: (slotId) => {
      const s = get();
      const saveX = s.inShowroomInterior && s.savedExteriorPose ? s.savedExteriorPose.x : playerRuntime.x;
      const saveY = s.inShowroomInterior && s.savedExteriorPose ? s.savedExteriorPose.y : playerRuntime.y;
      const saveZ = s.inShowroomInterior && s.savedExteriorPose ? s.savedExteriorPose.z : playerRuntime.z;
      const saveYaw = s.inShowroomInterior && s.savedExteriorPose ? s.savedExteriorPose.yaw : playerRuntime.yaw;
      const payload: SaveSlotDataV2 = {
        version: 3,
        slotId,
        savedAt: new Date().toISOString(),
        player: {
          x: Number(saveX.toFixed(3)),
          y: Number(saveY.toFixed(3)),
          z: Number(saveZ.toFixed(3)),
          yaw: Number(saveYaw.toFixed(4)),
          distanceTraveled: Number(playerRuntime.distanceTraveled.toFixed(2)),
        },
        stats: s.playerStats,
        bankBalance: s.bankBalance,
        reputation: s.reputation,
        appearance: s.appearance,
        inventory: s.inventory,
        equipped: s.equipped,
        quests: s.quests,
        relationships: s.relationships,
        messages: s.messages,
        transactions: s.transactions,
        career: s.career,
        properties: s.properties,
        ownedVehicles: s.ownedVehicles,
        activeVehicleId: s.activeVehicleId,
        skills: s.skills,
        unlockedAchievements: s.unlockedAchievements,
        exploredDistricts: s.exploredDistricts,
        worldEvents: s.worldEvents,
        weather: s.weather,
        gameTimeMinutes: useCityStore.getState().gameTimeMinutes,
        settings: s.settings,
        wanted: s.wanted,
        stolenRecords: s.stolenRecords,
        completedActivities: s.completedActivities,
        collectiblesFound: s.collectiblesFound,
        criminalMissions: s.criminalMissions,
        factions: s.factions,
        vehicleLastPos: s.activeVehicleId
          ? {
              x: Number(vehicleRuntime.x.toFixed(2)),
              z: Number(vehicleRuntime.z.toFixed(2)),
              yaw: Number(vehicleRuntime.yaw.toFixed(3)),
            }
          : null,
      };
      const ok = writeSaveSlot(slotId, payload);
      if (ok) {
        set({ hasSaveData: true });
        if (slotId !== 'autosave') {
          audioSystem.playNotification();
          s.showToast('Đã lưu tiến trình game thành công!', 2400);
        }
      } else if (slotId !== 'autosave') {
        s.showToast('Không thể lưu dữ liệu vào trình duyệt.', 2400);
      }
      return ok;
    },

    loadFromSlot: (slotId) => {
      const { data, corrupted } = readSaveSlot(slotId);
      if (!data) {
        get().showToast(
          corrupted ? 'Bản lưu bị lỗi định dạng và không thể tải.' : 'Ô lưu này hiện đang trống.',
          2600,
        );
        return false;
      }

      resetNpcRuntime();
      playerRuntime.x = data.player.x;
      playerRuntime.y = Number.isFinite(data.player.y)
        ? data.player.y
        : getGroundHeightAt(data.player.x, data.player.z);
      playerRuntime.z = data.player.z;
      playerRuntime.yaw = data.player.yaw || 0;
      playerRuntime.vx = 0;
      playerRuntime.vy = 0;
      playerRuntime.vz = 0;
      playerRuntime.speed = 0;
      playerRuntime.isGrounded = true;
      playerRuntime.isSprinting = false;
      playerRuntime.landingTimer = 0;
      playerRuntime.animState = 'idle';
      playerRuntime.distanceTraveled = data.player.distanceTraveled || 0;
      playerRuntime.cameraYaw = playerRuntime.yaw;
      playerRuntime.cameraPitch = 0.16;
      playerRuntime.cameraDistance = data.settings?.cameraDistance ?? 8.2;
      playerRuntime.spawnVersion += 1;

      const mergedSettings = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };
      audioSystem.syncSettings(mergedSettings);
      audioSystem.setWeather(data.weather || 'clear');
      useCityStore.setState({ gameTimeMinutes: data.gameTimeMinutes ?? 9 * 60 + 30 });

      syncBodyState('playing');
      if (data.vehicleLastPos) {
        vehicleRuntime.x = data.vehicleLastPos.x;
        vehicleRuntime.z = data.vehicleLastPos.z;
        vehicleRuntime.yaw = data.vehicleLastPos.yaw;
        vehicleRuntime.y = getGroundHeightAt(vehicleRuntime.x, vehicleRuntime.z);
      }
      const baseSandbox = createInitialSandboxState();
      set({
        gamePhase: 'playing',
        viewMode: 'play',
        activeModal: null,
        modalTarget: null,
        settingsReturnTo: null,
        appearance: data.appearance || { ...DEFAULT_APPEARANCE },
        playerStats: { ...INITIAL_PLAYER_STATS, ...data.stats },
        bankBalance: data.bankBalance ?? 1500,
        reputation: data.reputation ?? 10,
        inventory: Array.isArray(data.inventory) ? data.inventory : [...INITIAL_INVENTORY],
        equipped: data.equipped || createInitialEquipped(),
        quests: Array.isArray(data.quests) ? data.quests : createInitialQuestsV2(),
        quest: syncLegacyWelcomeQuest(data.quests || createInitialQuestsV2()),
        relationships: data.relationships || createInitialRelationships(),
        messages: data.messages || createInitialMessages(),
        transactions: data.transactions || [],
        career: data.career || createInitialCareer(),
        properties: data.properties || [],
        ownedVehicles: data.ownedVehicles || [],
        activeVehicleId: data.activeVehicleId || null,
        pendingDeliveryVehicleId: null,
        inShowroomInterior: false,
        dealershipInitialVehicleId: null,
        savedExteriorPose: null,
        isDriving: false,
        skills: data.skills || createInitialSkills(),
        unlockedAchievements: data.unlockedAchievements || [],
        exploredDistricts: (data.exploredDistricts as DistrictId[]) || ['business'],
        worldEvents: data.worldEvents || createInitialWorldEvents(),
        weather: data.weather || 'clear',
        weatherLabel: WEATHER_LABELS[data.weather || 'clear'],
        settings: mergedSettings,
        cameraMode: mergedSettings.cameraMode,
        horizontalSensitivity: mergedSettings.horizontalSensitivity,
        verticalSensitivity: mergedSettings.verticalSensitivity,
        currentDistrictName: getDistrictNameAt(playerRuntime.x, playerRuntime.z),
        hasSaveData: true,
        ...baseSandbox,
        wanted: data.wanted ? { ...createInitialWantedState(), ...data.wanted, arrestProgress: 0 } : baseSandbox.wanted,
        stolenRecords: Array.isArray(data.stolenRecords) ? data.stolenRecords : [],
        completedActivities: Array.isArray(data.completedActivities) ? data.completedActivities : [],
        collectiblesFound: Array.isArray(data.collectiblesFound) ? data.collectiblesFound : [],
        criminalMissions: data.criminalMissions
          ? { ...createInitialCriminalProgress(), ...data.criminalMissions }
          : baseSandbox.criminalMissions,
        factions: data.factions ? { ...createInitialFactions(), ...data.factions } : baseSandbox.factions,
      });
      get().showToast('Đã tải bản lưu thành công!', 2400);
      return true;
    },

    deleteSlot: (slotId) => {
      deleteSaveSlot(slotId);
      set({ hasSaveData: hasAnySave() });
      get().showToast('Đã xóa ô lưu.', 1800);
    },

    getSaveSlots: () => listSaveSlots(),
    refreshSaveAvailability: () => set({ hasSaveData: hasAnySave() }),

    // ================= INTERACTION & MOVEMENT =================
    setActivePrompt: (target) => {
      const cur = get().activePrompt;
      if (cur?.id === target?.id && cur?.promptLabel === target?.promptLabel) return;
      set({ activePrompt: target });
    },

    interactWithCurrent: () => {
      const { activePrompt, gamePhase, viewMode, activeModal } = get();
      if (gamePhase !== 'playing' || viewMode !== 'play' || activeModal || !activePrompt) {
        return;
      }
      audioSystem.playInteract();

      if (activePrompt.kind === 'showroom_enter') {
        get().enterShowroom();
        return;
      }

      if (activePrompt.kind === 'showroom_exit') {
        get().exitShowroom();
        return;
      }

      if (activePrompt.kind === 'showroom_npc') {
        set({
          activeModal: 'npc_dialog',
          modalTarget: {
            ...activePrompt,
            npcId: 'npc-showroom-sales',
          },
        });
        return;
      }

      if (activePrompt.kind === 'showroom_kiosk') {
        get().openDealership(null);
        return;
      }

      if (activePrompt.kind === 'showroom_car') {
        get().openDealership(activePrompt.vehicleId ?? null);
        return;
      }

      if (activePrompt.kind === 'collectible' && activePrompt.collectibleId) {
        get().collectItem(activePrompt.collectibleId);
        return;
      }

      if (activePrompt.kind === 'traffic_vehicle' && activePrompt.trafficId) {
        get().attemptStealVehicle(activePrompt.trafficId);
        return;
      }

      if (activePrompt.kind === 'city_location' && activePrompt.locationId) {
        get().openLocation(activePrompt.locationId);
        return;
      }

      if (activePrompt.kind === 'npc') {
        if (activePrompt.npcId === 'npc-receptionist') {
          get().completeQuestObjective('quest-welcome', 'explore_city');
          get().completeQuestObjective('quest-welcome', 'find_hq');
          get().completeQuestObjective('quest-welcome', 'approach_reception');
          get().completeQuestObjective('quest-welcome', 'talk_receptionist');
        }
        set({ activeModal: 'npc_dialog', modalTarget: activePrompt });
        return;
      }

      if (activePrompt.buildingId === 'biz-hq' || activePrompt.buildingId === 'biz-reception') {
        get().completeQuestObjective('quest-welcome', 'explore_city');
        get().completeQuestObjective('quest-welcome', 'find_hq');
        if (activePrompt.buildingId === 'biz-reception') {
          get().completeQuestObjective('quest-welcome', 'approach_reception');
        }
      }

      set({ activeModal: 'building_interact', modalTarget: activePrompt });
    },

    updateFromMovement: (x, z, distanceTraveled) => {
      const state = get();
      const districtId = getDistrictIdAt(x, z);
      const nextDistrict = getDistrictNameAt(x, z);
      const explored = state.exploredDistricts.includes(districtId)
        ? state.exploredDistricts
        : [...state.exploredDistricts, districtId];

      // Welcome quest movement evaluation
      const welcomeCheck = evaluateMovementQuestProgress(state.quest, x, z, distanceTraveled);
      let nextQuests = state.quests;
      let questChanged = false;

      if (welcomeCheck.changed) {
        questChanged = true;
        nextQuests = nextQuests.map((q) => {
          if (q.id !== 'quest-welcome') return q;
          return {
            ...q,
            objectives: q.objectives.map((o) => {
              const matched = welcomeCheck.quest.objectives.find((wo) => wo.id === o.id);
              return matched ? { ...o, completed: matched.completed } : o;
            }),
          };
        });
      }

      if (explored.length >= 3) {
        const daily = nextQuests.find((q) => q.id === 'quest-daily-explore');
        const obj = daily?.objectives.find((o) => o.id === 'visit_3_districts');
        if (daily && obj && !obj.completed) {
          questChanged = true;
          nextQuests = nextQuests.map((q) =>
            q.id !== 'quest-daily-explore'
              ? q
              : {
                  ...q,
                  objectives: q.objectives.map((o) =>
                    o.id === 'visit_3_districts' ? { ...o, completed: true } : o,
                  ),
                },
          );
        }
      }

      if (questChanged || nextDistrict !== state.currentDistrictName || explored !== state.exploredDistricts) {
        set({
          quests: nextQuests,
          quest: syncLegacyWelcomeQuest(nextQuests),
          currentDistrictName: nextDistrict,
          exploredDistricts: explored,
        });
        if (explored.length >= 4) get().evaluateAchievements();
      }
    },

    drainNeeds: (deltaSeconds, isSprinting, isMoving) => {
      if (deltaSeconds <= 0) return;
      const state = get();
      const mods = computeGameplayModifiers(state.skills, state.equipped);
      const energyDrain = (isSprinting ? 2.2 : isMoving ? 0.35 : -0.8) * mods.needsDrainMultiplier;
      const hungerDrain = (isSprinting ? 0.25 : 0.1) * mods.needsDrainMultiplier;
      const nextEnergy = Math.max(15, Math.min(100, state.playerStats.energy - energyDrain * deltaSeconds));
      const nextHunger = Math.max(15, Math.min(100, state.playerStats.hunger - hungerDrain * deltaSeconds));
      if (
        Math.abs(nextEnergy - state.playerStats.energy) >= 0.4 ||
        Math.abs(nextHunger - state.playerStats.hunger) >= 0.4
      ) {
        set({
          playerStats: {
            ...state.playerStats,
            energy: Number(nextEnergy.toFixed(1)),
            hunger: Number(nextHunger.toFixed(1)),
          },
        });
      }
    },

    setWeather: (weather) => {
      audioSystem.setWeather(weather);
      set({ weather, weatherLabel: WEATHER_LABELS[weather] });
    },

    setWaypoint: (waypoint) => {
      audioSystem.playUiClick();
      set({ waypoint });
      if (waypoint) {
        get().showToast(`Đã đặt điểm chỉ đường: ${waypoint.label}`, 2200);
      }
    },

    claimWorldEvent: (eventId) => {
      const evt = get().worldEvents.find((e) => e.id === eventId);
      if (!evt || evt.completed) return;
      const nextEvents = get().worldEvents.map((e) =>
        e.id === eventId ? { ...e, completed: true } : e,
      );
      set({ worldEvents: nextEvents });
      grantXpAndMoney(evt.rewardMoney, evt.rewardXp, `Sự kiện: ${evt.title}`);
      audioSystem.playReward();
      get().pushNotification(
        `Hoàn thành sự kiện!`,
        `${evt.title} (+${formatNumberVi(evt.rewardMoney)} · +${evt.rewardXp} XP)`,
        'event',
      );
    },

    // ================= INVENTORY & SHOP =================
    addItem: (itemId, qty = 1) => {
      const def = ITEM_MAP[itemId];
      if (!def || qty <= 0) return;
      const inv = [...get().inventory];
      const existingIdx = inv.findIndex((e) => e.itemId === itemId);
      if (existingIdx >= 0 && def.stackable) {
        inv[existingIdx] = { ...inv[existingIdx], quantity: inv[existingIdx].quantity + qty };
      } else if (existingIdx < 0) {
        inv.push({ itemId, quantity: qty });
      }
      set({ inventory: inv });
      get().pushNotification('Nhận vật phẩm', `${def.name} x${qty}`, 'info');
    },

    useItem: (itemId) => {
      const def = ITEM_MAP[itemId];
      if (!def || def.category !== 'consumable') return;
      const entry = get().inventory.find((e) => e.itemId === itemId);
      if (!entry || entry.quantity <= 0) return;

      const inv = get()
        .inventory.map((e) => (e.itemId === itemId ? { ...e, quantity: e.quantity - 1 } : e))
        .filter((e) => e.quantity > 0);
      const s = get().playerStats;
      set({
        inventory: inv,
        playerStats: {
          ...s,
          health: Math.min(100, s.health + (def.effect?.health ?? 0)),
          energy: Math.min(100, s.energy + (def.effect?.energy ?? 0)),
          hunger: Math.min(100, s.hunger + (def.effect?.hunger ?? 0)),
        },
      });
      if (def.effect?.xp) {
        grantXpAndMoney(0, def.effect.xp, `Sử dụng ${def.name}`);
      }
      audioSystem.playInteract();
      get().showToast(`Đã dùng ${def.name}!`, 2200);
      get().completeQuestObjective('quest-daily-explore', 'use_consumable');
    },

    equipItem: (itemId) => {
      const def = ITEM_MAP[itemId];
      if (!def || !def.equipSlot) return;
      const hasIt = get().inventory.some((e) => e.itemId === itemId);
      if (!hasIt) return;

      const nextEquipped = { ...get().equipped, [def.equipSlot]: itemId };
      const nextAppearance = { ...get().appearance };
      if (def.equipSlot === 'outfit' && def.outfitId) {
        nextAppearance.outfitId = def.outfitId;
      }
      if (def.equipSlot === 'accessory' && def.accessoryId) {
        nextAppearance.accessory = def.accessoryId;
      }
      audioSystem.playUiClick();
      set({ equipped: nextEquipped, appearance: nextAppearance });
      get().showToast(`Đã trang bị ${def.name}.`, 2000);
      get().evaluateAchievements();
    },

    unequipSlot: (slot) => {
      const nextEquipped = { ...get().equipped, [slot]: null };
      const nextAppearance = { ...get().appearance };
      if (slot === 'accessory') nextAppearance.accessory = 'none';
      audioSystem.playUiClick();
      set({ equipped: nextEquipped, appearance: nextAppearance });
    },

    dropItem: (itemId) => {
      const def = ITEM_MAP[itemId];
      if (!def || !def.droppable) return;
      const inv = get()
        .inventory.map((e) => (e.itemId === itemId ? { ...e, quantity: e.quantity - 1 } : e))
        .filter((e) => e.quantity > 0);
      const equipped = { ...get().equipped };
      if (!inv.some((e) => e.itemId === itemId)) {
        if (equipped.outfit === itemId) equipped.outfit = null;
        if (equipped.accessory === itemId) equipped.accessory = null;
      }
      set({ inventory: inv, equipped });
      get().showToast(`Đã bỏ ${def.name}.`, 1800);
    },

    buyItem: (itemId) => {
      const def = ITEM_MAP[itemId];
      if (!def || def.price <= 0) return false;
      const mods = computeGameplayModifiers(get().skills, get().equipped);
      const finalPrice = Math.round(def.price * mods.shopDiscountMultiplier);
      if (!def.stackable && get().inventory.some((e) => e.itemId === itemId)) {
        get().showToast('Bạn đã sở hữu vật phẩm này rồi.', 2000);
        return false;
      }
      if (!get().spendCash(finalPrice, `Mua ${def.name}`)) return false;
      get().addItem(itemId, 1);
      if (def.equipSlot) get().equipItem(itemId);
      audioSystem.playReward();
      get().evaluateAchievements();
      return true;
    },

    // ================= QUESTS & DIALOGUE =================
    completeQuestObjective: (questId, objectiveId) => {
      let changed = false;
      const nextQuests = get().quests.map((q) => {
        if (q.id !== questId || q.status !== 'active') return q;
        const already = q.objectives.find((o) => o.id === objectiveId)?.completed;
        if (already) return q;
        changed = true;
        return {
          ...q,
          objectives: q.objectives.map((o) =>
            o.id === objectiveId ? { ...o, completed: true } : o,
          ),
        };
      });
      if (!changed) return;
      set({ quests: nextQuests, quest: syncLegacyWelcomeQuest(nextQuests) });

      // Auto-complete daily quest when all required objectives done
      const updated = nextQuests.find((q) => q.id === questId);
      if (
        updated &&
        updated.category === 'daily' &&
        !updated.rewardClaimed &&
        updated.objectives.filter((o) => !o.optional).every((o) => o.completed)
      ) {
        get().claimQuestReward(questId);
      }
    },

    claimQuestReward: (questId) => {
      const target = get().quests.find((q) => q.id === questId);
      if (!target || target.rewardClaimed) return;

      const nextQuests = get().quests.map((q) => {
        if (q.id === questId) {
          return {
            ...q,
            status: 'completed' as const,
            rewardClaimed: true,
            objectives: q.objectives.map((o) => ({ ...o, completed: true })),
          };
        }
        if (q.status === 'locked' && q.prerequisites.includes(questId)) {
          return { ...q, status: 'active' as const };
        }
        return q;
      });

      set({
        quests: nextQuests,
        quest: syncLegacyWelcomeQuest(nextQuests),
        reputation: get().reputation + (target.rewardReputation ?? 0),
        waypoint: questId === 'quest-welcome' ? null : get().waypoint,
      });

      if (target.rewardItemId) {
        get().addItem(target.rewardItemId, 1);
      }
      const { stats, leveledUp, actualXp } = grantXpAndMoney(
        target.rewardMoney,
        target.rewardXp,
        `Thưởng nhiệm vụ: ${target.title}`,
      );
      audioSystem.playReward();
      const msg = leveledUp
        ? `Hoàn thành nhiệm vụ! +${formatNumberVi(target.rewardMoney)} · +${actualXp} XP · Lên cấp ${stats.level}!`
        : `Hoàn thành nhiệm vụ! +${formatNumberVi(target.rewardMoney)} · +${actualXp} XP`;
      get().showToast(msg, 4200);
      get().evaluateAchievements();
    },

    retryQuest: (questId) => {
      const nextQuests = get().quests.map((q) =>
        q.id === questId
          ? {
              ...q,
              status: 'active' as const,
              rewardClaimed: false,
              objectives: q.objectives.map((o) => ({ ...o, completed: false })),
            }
          : q,
      );
      set({ quests: nextQuests, quest: syncLegacyWelcomeQuest(nextQuests) });
    },

    completeReceptionistTalkAndReward: () => {
      get().completeQuestObjective('quest-welcome', 'explore_city');
      get().completeQuestObjective('quest-welcome', 'find_hq');
      get().completeQuestObjective('quest-welcome', 'approach_reception');
      get().completeQuestObjective('quest-welcome', 'talk_receptionist');
      get().completeQuestObjective('quest-welcome', 'claim_reward');
      get().claimQuestReward('quest-welcome');
      set({ activeModal: null, modalTarget: null });
    },

    applyDialogueChoice: (npcId, choice) => {
      const rel = get().relationships[npcId] || {
        npcId,
        friendship: 5,
        professional: 5,
        conversations: 0,
      };
      set({
        relationships: {
          ...get().relationships,
          [npcId]: {
            ...rel,
            friendship: Math.max(0, Math.min(100, rel.friendship + (choice.friendshipDelta ?? 0))),
            professional: Math.max(0, Math.min(100, rel.professional + (choice.professionalDelta ?? 0))),
            conversations: rel.conversations + 1,
            lastTalkedAt: nowTimeLabel(),
          },
        },
        reputation: get().reputation + (choice.reputationDelta ?? 0),
      });

      if (choice.completeQuestObjective) {
        get().completeQuestObjective(
          choice.completeQuestObjective.questId,
          choice.completeQuestObjective.objectiveId,
        );
      }
      if (choice.claimQuestReward) {
        get().claimQuestReward(choice.claimQuestReward);
      }
      if (choice.moneyDelta || choice.xpDelta) {
        grantXpAndMoney(choice.moneyDelta ?? 0, choice.xpDelta ?? 0, 'Hội thoại cư dân');
      }
      if (choice.toast) {
        get().showToast(choice.toast, 2400);
      }
      get().evaluateAchievements();
    },

    sendMessage: (recipientId, text) => {
      const npc = NPCS.find((n) => n.id === recipientId);
      if (!npc || !text.trim()) return;
      const clean = text.trim();
      const playerMsg: MessageEntry = {
        id: nextId('msg'),
        senderId: recipientId,
        senderName: get().appearance.name,
        text: clean,
        timestamp: nowTimeLabel(),
        fromPlayer: true,
        read: true,
      };
      const replyMsg: MessageEntry = {
        id: nextId('msg'),
        senderId: recipientId,
        senderName: npc.name,
        text: npc.greetings[0],
        timestamp: nowTimeLabel(),
        read: true,
      };
      set({ messages: [...get().messages, playerMsg, replyMsg] });
      get().applyDialogueChoice(recipientId, {
        id: 'sms-reply',
        label: clean,
        nextNodeId: null,
        friendshipDelta: 3,
      });
    },

    markMessagesRead: () => {
      if (get().messages.every((m) => m.read)) return;
      set({ messages: get().messages.map((m) => ({ ...m, read: true })) });
    },

    // ================= ECONOMY & CAREER =================
    addCash: (amount, description) => {
      if (amount <= 0) return;
      grantXpAndMoney(amount, 0, description);
      get().evaluateAchievements();
    },

    spendCash: (amount, description) => {
      if (amount <= 0) return true;
      if (get().playerStats.money < amount) {
        get().showToast('Không đủ tiền mặt!', 2200);
        return false;
      }
      grantXpAndMoney(-amount, 0, description);
      return true;
    },

    depositMoney: (amount) => {
      if (amount <= 0 || get().playerStats.money < amount) {
        get().showToast('Số tiền mặt không đủ để gửi.', 2200);
        return false;
      }
      set({
        playerStats: { ...get().playerStats, money: get().playerStats.money - amount },
        bankBalance: get().bankBalance + amount,
        transactions: [
          {
            id: nextId('tx'),
            type: 'deposit' as const,
            amount,
            description: 'Gửi tiền vào tài khoản Ngân hàng Skyline',
            timestamp: nowTimeLabel(),
          },
          ...get().transactions,
        ].slice(0, 40),
      });
      audioSystem.playInteract();
      get().completeQuestObjective('quest-career-start', 'deposit_bank');
      get().showToast(`Đã gửi ${formatNumberVi(amount)} vào ngân hàng.`, 2200);
      get().evaluateAchievements();
      return true;
    },

    withdrawMoney: (amount) => {
      if (amount <= 0 || get().bankBalance < amount) {
        get().showToast('Số dư ngân hàng không đủ.', 2200);
        return false;
      }
      set({
        playerStats: { ...get().playerStats, money: get().playerStats.money + amount },
        bankBalance: get().bankBalance - amount,
        transactions: [
          {
            id: nextId('tx'),
            type: 'withdraw' as const,
            amount,
            description: 'Rút tiền từ Ngân hàng Skyline',
            timestamp: nowTimeLabel(),
          },
          ...get().transactions,
        ].slice(0, 40),
      });
      audioSystem.playInteract();
      get().showToast(`Đã rút ${formatNumberVi(amount)} tiền mặt.`, 2200);
      return true;
    },

    applyForJob: (jobId, passedInterview) => {
      const role = JOB_ROLES.find((j) => j.id === jobId);
      if (!role) return false;
      if (!passedInterview) {
        get().showToast('Câu trả lời phỏng vấn chưa phù hợp, hãy thử lại!', 2600);
        return false;
      }
      if (get().playerStats.level < role.levelRequired) {
        get().showToast(`Cần đạt Cấp ${role.levelRequired} cho vị trí này.`, 2400);
        return false;
      }
      set({
        career: {
          ...get().career,
          currentJobId: role.id,
          shiftReady: true,
          performance: Math.max(60, get().career.performance),
        },
      });
      audioSystem.playReward();
      get().completeQuestObjective('quest-career-start', 'get_job');
      get().pushNotification('Trúng tuyển!', `Chào mừng ${role.title} tại ${role.company}`, 'reward');
      get().evaluateAchievements();
      return true;
    },

    completeWorkShift: () => {
      const { career, playerStats, skills, equipped } = get();
      if (!career.currentJobId) return false;
      const role = JOB_ROLES.find((j) => j.id === career.currentJobId);
      if (!role) return false;
      if (playerStats.energy < role.energyCost) {
        get().showToast('Năng lượng quá thấp! Hãy uống cà phê hoặc nghỉ ngơi.', 2600);
        return false;
      }
      const mods = computeGameplayModifiers(skills, equipped);
      const payout = Math.round(role.salaryPerShift * mods.salaryMultiplier);
      const nextPerf = Math.min(100, career.performance + 12);
      set({
        playerStats: {
          ...playerStats,
          energy: Math.max(10, playerStats.energy - role.energyCost),
        },
        career: {
          ...career,
          shiftsCompleted: career.shiftsCompleted + 1,
          performance: nextPerf,
        },
      });
      grantXpAndMoney(payout, 55, `Lương ca làm: ${role.title}`);
      get().completeQuestObjective('quest-career-start', 'complete_shift');
      const cq = get().quests.find((q) => q.id === 'quest-career-start');
      if (cq && cq.status === 'active' && cq.objectives.filter((o) => !o.optional).every((o) => o.completed)) {
        get().claimQuestReward('quest-career-start');
      }
      audioSystem.playReward();
      get().showToast(`Hoàn thành ca làm! +${formatNumberVi(payout)} · +55 XP`, 3200);
      get().evaluateAchievements();
      return true;
    },

    requestPromotion: () => {
      const { career, playerStats, skills } = get();
      if (!career.currentJobId) return false;
      const role = JOB_ROLES.find((j) => j.id === career.currentJobId);
      if (!role?.nextRoleId) {
        get().showToast('Bạn đang giữ vị trí cao nhất trong lộ trình!', 2400);
        return false;
      }
      const nextRole = JOB_ROLES.find((j) => j.id === role.nextRoleId);
      if (!nextRole) return false;
      if (career.performance < 80 || career.shiftsCompleted < 2 || playerStats.level < nextRole.levelRequired) {
        get().showToast(
          `Cần Hiệu suất ≥ 80%, ≥ 2 ca làm và Cấp ${nextRole.levelRequired} để thăng chức.`,
          2800,
        );
        return false;
      }
      if (nextRole.minSkill && skills[nextRole.minSkill.category] < nextRole.minSkill.level) {
        get().showToast(`Cần nâng kỹ năng phù hợp lên cấp ${nextRole.minSkill.level}!`, 2600);
        return false;
      }
      set({
        career: {
          ...career,
          currentJobId: nextRole.id,
          promotions: career.promotions + 1,
          performance: 65,
        },
        reputation: get().reputation + 20,
      });
      audioSystem.playReward();
      get().pushNotification('Thăng chức!', `Bạn đã trở thành ${nextRole.title}!`, 'reward');
      return true;
    },

    // ================= PROPERTY & FURNITURE =================
    rentProperty: (propertyId) => {
      const p = PROPERTIES_CATALOG.find((x) => x.id === propertyId);
      if (!p) return false;
      if (get().properties.some((x) => x.propertyId === propertyId)) {
        get().showToast('Bạn đã có quyền sử dụng bất động sản này.', 2000);
        return false;
      }
      if (!get().spendCash(p.rentPrice, `Thuê ${p.name}`)) return false;
      set({
        properties: [...get().properties, { propertyId, mode: 'rented', furniture: ['desk'] }],
      });
      audioSystem.playReward();
      get().showToast(`Đã thuê ${p.name}!`, 2600);
      get().evaluateAchievements();
      return true;
    },

    buyProperty: (propertyId) => {
      const p = PROPERTIES_CATALOG.find((x) => x.id === propertyId);
      if (!p) return false;
      const existing = get().properties.find((x) => x.propertyId === propertyId);
      if (existing?.mode === 'owned') return false;
      if (!get().spendCash(p.buyPrice, `Mua ${p.name}`)) return false;
      const nextProps: PropertyOwnership[] = existing
        ? get().properties.map((x) => (x.propertyId === propertyId ? { ...x, mode: 'owned' as const } : x))
        : [...get().properties, { propertyId, mode: 'owned', furniture: ['desk', 'lamp'] as FurnitureId[] }];
      set({ properties: nextProps });
      audioSystem.playReward();
      get().pushNotification('Sở hữu bất động sản!', p.name, 'reward');
      get().evaluateAchievements();
      return true;
    },

    enterProperty: (propertyId) => {
      set({ activePropertyId: propertyId, activeModal: 'interior' });
    },

    toggleFurniture: (propertyId, furnitureId) => {
      const owned = get().properties.find((x) => x.propertyId === propertyId);
      const def = FURNITURE_CATALOG.find((f) => f.id === furnitureId);
      if (!owned || !def) return;
      const hasIt = owned.furniture.includes(furnitureId);
      if (hasIt) {
        set({
          properties: get().properties.map((x) =>
            x.propertyId === propertyId
              ? { ...x, furniture: x.furniture.filter((f) => f !== furnitureId) }
              : x,
          ),
        });
        get().showToast(`Đã cất ${def.name}.`, 1800);
        return;
      }
      if (!get().spendCash(def.price, `Mua nội thất: ${def.name}`)) return;
      set({
        properties: get().properties.map((x) =>
          x.propertyId === propertyId ? { ...x, furniture: [...x.furniture, furnitureId] } : x,
        ),
      });
      audioSystem.playInteract();
      get().showToast(`Đã bài trí ${def.name}!`, 2200);
    },

    restInProperty: () => {
      set({
        playerStats: {
          ...get().playerStats,
          energy: 100,
          health: Math.min(100, get().playerStats.health + 25),
        },
      });
      audioSystem.playReward();
      get().showToast('Đã nghỉ ngơi thoải mái! Hồi đầy Năng lượng.', 2400);
    },

    // ================= VEHICLES =================
    buyVehicle: (vehicleId, color) => {
      const v = VEHICLES_CATALOG.find((x) => x.id === vehicleId);
      if (!v) return false;
      if (get().ownedVehicles.some((o) => o.vehicleId === vehicleId)) {
        get().showToast('Bạn đã sở hữu mẫu xe này.', 2000);
        return false;
      }
      if (!get().spendCash(v.price, `Mua xe ${v.name}`)) return false;
      const newVeh: OwnedVehicleState = {
        vehicleId,
        color: color || v.defaultColor,
        fuel: v.fuelCapacity,
        condition: 100,
        delivered: true,
        deliverySpot: 'city',
        purchasedAt: nowTimeLabel(),
      };
      // Park slightly ahead-right of the player along the boulevard
      vehicleRuntime.x = Math.min(14, Math.max(-14, playerRuntime.x + 4.2));
      vehicleRuntime.z = Math.min(50, Math.max(-50, playerRuntime.z - 1.6));
      vehicleRuntime.y = getGroundHeightAt(vehicleRuntime.x, vehicleRuntime.z);
      vehicleRuntime.yaw = -Math.PI / 2;
      vehicleRuntime.speed = 0;
      vehicleRuntime.fuel = v.fuelCapacity;
      vehicleRuntime.condition = 100;

      set({
        ownedVehicles: [...get().ownedVehicles, newVeh],
        activeVehicleId: vehicleId,
        vehicleHud: { speed: 0, fuel: v.fuelCapacity, condition: 100 },
      });
      audioSystem.playReward();
      get().pushNotification('Mua xe thành công!', `${v.name} — nhấn F gần xe để lái!`, 'reward');
      get().evaluateAchievements();
      return true;
    },

    purchaseVehicleWithDelivery: (vehicleId, color) => {
      const v = VEHICLES_CATALOG.find((x) => x.id === vehicleId);
      if (!v) return false;
      if (get().ownedVehicles.some((o) => o.vehicleId === vehicleId)) {
        get().showToast('Bạn đã sở hữu mẫu xe này trong Gara.', 2200);
        return false;
      }
      if (!get().spendCash(v.price, `Mua xe tại Auto Showroom: ${v.name}`)) return false;
      const newVeh: OwnedVehicleState = {
        vehicleId,
        color: color || v.defaultColor,
        fuel: v.fuelCapacity,
        condition: 100,
        delivered: true,
        deliverySpot: 'dealership',
        purchasedAt: nowTimeLabel(),
      };
      // Spawn purchased car at exterior delivery parking lot (never teleport player into it)
      vehicleRuntime.x = SHOWROOM_DELIVERY_POS[0];
      vehicleRuntime.y = getGroundHeightAt(SHOWROOM_DELIVERY_POS[0], SHOWROOM_DELIVERY_POS[2]);
      vehicleRuntime.z = SHOWROOM_DELIVERY_POS[2];
      vehicleRuntime.yaw = SHOWROOM_DELIVERY_YAW;
      vehicleRuntime.speed = 0;
      vehicleRuntime.steerAngle = 0;
      vehicleRuntime.fuel = v.fuelCapacity;
      vehicleRuntime.condition = 100;

      set({
        ownedVehicles: [...get().ownedVehicles, newVeh],
        activeVehicleId: vehicleId,
        pendingDeliveryVehicleId: vehicleId,
        vehicleHud: { speed: 0, fuel: v.fuelCapacity, condition: 100 },
        waypoint: {
          x: SHOWROOM_DELIVERY_POS[0],
          z: SHOWROOM_DELIVERY_POS[2],
          label: `Bãi giao xe · ${v.name}`,
        },
      });
      audioSystem.playReward();
      get().pushNotification(
        'Mua xe thành công!',
        `${v.name} đã sẵn sàng tại Khu Giao Xe Auto Showroom.`,
        'reward',
      );
      get().evaluateAchievements();
      return true;
    },

    deliverVehicleToLot: (vehicleId) => {
      const owned = get().ownedVehicles.find((o) => o.vehicleId === vehicleId);
      const spec = VEHICLES_CATALOG.find((v) => v.id === vehicleId);
      if (!owned || !spec) return;
      vehicleRuntime.x = SHOWROOM_DELIVERY_POS[0];
      vehicleRuntime.y = getGroundHeightAt(SHOWROOM_DELIVERY_POS[0], SHOWROOM_DELIVERY_POS[2]);
      vehicleRuntime.z = SHOWROOM_DELIVERY_POS[2];
      vehicleRuntime.yaw = SHOWROOM_DELIVERY_YAW;
      vehicleRuntime.speed = 0;
      vehicleRuntime.steerAngle = 0;
      vehicleRuntime.fuel = owned.fuel;
      vehicleRuntime.condition = owned.condition;

      set({
        activeVehicleId: vehicleId,
        pendingDeliveryVehicleId: vehicleId,
        ownedVehicles: get().ownedVehicles.map((o) =>
          o.vehicleId === vehicleId ? { ...o, delivered: true, deliverySpot: 'dealership' } : o,
        ),
        vehicleHud: { speed: 0, fuel: owned.fuel, condition: owned.condition },
        waypoint: {
          x: SHOWROOM_DELIVERY_POS[0],
          z: SHOWROOM_DELIVERY_POS[2],
          label: `Bãi giao xe · ${spec.name}`,
        },
      });
      audioSystem.playInteract();
      get().showToast(`${spec.name} đã được chuyển đến bãi giao xe Auto Showroom!`, 2600);
    },

    enterShowroom: () => {
      const s = get();
      if (s.inShowroomInterior) return;
      if (s.isDriving) {
        s.showToast('Vui lòng xuống xe trước khi vào Auto Showroom.', 2200);
        return;
      }
      const savedPose = {
        x: playerRuntime.x,
        y: playerRuntime.y,
        z: playerRuntime.z,
        yaw: playerRuntime.yaw,
        cameraYaw: playerRuntime.cameraYaw,
        cameraPitch: playerRuntime.cameraPitch,
      };
      playerRuntime.x = SHOWROOM_INTERIOR_ORIGIN[0];
      playerRuntime.y = SHOWROOM_INTERIOR_ORIGIN[1];
      playerRuntime.z = SHOWROOM_INTERIOR_ORIGIN[2] + 4.8;
      playerRuntime.yaw = 0;
      playerRuntime.cameraYaw = 0;
      playerRuntime.cameraPitch = 0.22;
      playerRuntime.vx = 0;
      playerRuntime.vz = 0;
      playerRuntime.vy = 0;
      playerRuntime.speed = 0;
      playerRuntime.isGrounded = true;

      set({
        inShowroomInterior: true,
        savedExteriorPose: savedPose,
        activeModal: null,
        activePrompt: null,
        viewMode: 'play',
        cameraResetVersion: s.cameraResetVersion + 1,
      });
      audioSystem.playInteract();
      s.showToast('Chào mừng đến bên trong AUTO SHOWROOM! Tiến đến quầy lễ tân hoặc các mẫu xe.', 2800);
    },

    exitShowroom: () => {
      const s = get();
      if (!s.inShowroomInterior) return;
      const restore = s.savedExteriorPose ?? {
        x: SHOWROOM_ENTRANCE_POS[0],
        y: getGroundHeightAt(SHOWROOM_ENTRANCE_POS[0], SHOWROOM_ENTRANCE_POS[1]),
        z: SHOWROOM_ENTRANCE_POS[1] - 1.2,
        yaw: 0,
        cameraYaw: 0,
        cameraPitch: 0.26,
      };
      playerRuntime.x = restore.x;
      playerRuntime.y = getGroundHeightAt(restore.x, restore.z);
      playerRuntime.z = restore.z;
      playerRuntime.yaw = restore.yaw;
      playerRuntime.cameraYaw = restore.cameraYaw;
      playerRuntime.cameraPitch = restore.cameraPitch;
      playerRuntime.vx = 0;
      playerRuntime.vz = 0;
      playerRuntime.vy = 0;
      playerRuntime.speed = 0;
      playerRuntime.isGrounded = true;

      set({
        inShowroomInterior: false,
        savedExteriorPose: null,
        activeModal: null,
        activePrompt: null,
        cameraResetVersion: s.cameraResetVersion + 1,
      });
      audioSystem.playInteract();
      if (s.pendingDeliveryVehicleId) {
        s.showToast('Xe mới của bạn đang chờ ở Khu Giao Xe ngay bên phải Showroom!', 3000);
      }
    },

    openDealership: (vehicleId = null) => {
      set({
        activeModal: 'dealership',
        dealershipInitialVehicleId: vehicleId,
      });
    },

    selectActiveVehicle: (vehicleId) => {
      const owned = get().ownedVehicles.find((o) => o.vehicleId === vehicleId);
      if (!owned) return;
      vehicleRuntime.fuel = owned.fuel;
      vehicleRuntime.condition = owned.condition;
      set({
        activeVehicleId: vehicleId,
        vehicleHud: { speed: 0, fuel: owned.fuel, condition: owned.condition },
      });
    },

    paintVehicle: (vehicleId, color) => {
      if (!get().spendCash(150, 'Đổi màu sơn xe')) return;
      set({
        ownedVehicles: get().ownedVehicles.map((o) =>
          o.vehicleId === vehicleId ? { ...o, color } : o,
        ),
      });
      audioSystem.playInteract();
      get().showToast('Đã sơn lại màu xe!', 2000);
    },

    refuelVehicle: (vehicleId) => {
      const owned = get().ownedVehicles.find((o) => o.vehicleId === vehicleId);
      const spec = VEHICLES_CATALOG.find((v) => v.id === vehicleId);
      if (!owned || !spec) return false;
      if (!get().spendCash(120, `Đổ xăng / Sạc điện: ${spec.name}`)) return false;
      vehicleRuntime.fuel = spec.fuelCapacity;
      set({
        ownedVehicles: get().ownedVehicles.map((o) =>
          o.vehicleId === vehicleId ? { ...o, fuel: spec.fuelCapacity } : o,
        ),
        vehicleHud: { ...get().vehicleHud, fuel: spec.fuelCapacity },
      });
      get().showToast('Đã nạp đầy nhiên liệu!', 2000);
      return true;
    },

    repairVehicle: (vehicleId) => {
      const owned = get().ownedVehicles.find((o) => o.vehicleId === vehicleId);
      const spec = VEHICLES_CATALOG.find((v) => v.id === vehicleId);
      if (!owned || !spec) return false;
      if (!get().spendCash(180, `Bảo dưỡng sửa chữa: ${spec.name}`)) return false;
      vehicleRuntime.condition = 100;
      set({
        ownedVehicles: get().ownedVehicles.map((o) =>
          o.vehicleId === vehicleId ? { ...o, condition: 100 } : o,
        ),
        vehicleHud: { ...get().vehicleHud, condition: 100 },
      });
      get().showToast('Xe đã được bảo dưỡng hoàn hảo!', 2000);
      return true;
    },

    toggleDriving: () => {
      const state = get();
      if (!state.activeVehicleId) {
        state.showToast('Bạn chưa sở hữu xe. Hãy mua xe tại Showroom!', 2400);
        return;
      }
      if (state.isDriving) {
        // Exit vehicle to the left side safely
        playerRuntime.x = vehicleRuntime.x - 1.8;
        playerRuntime.z = vehicleRuntime.z;
        playerRuntime.y = getGroundHeightAt(playerRuntime.x, playerRuntime.z);
        playerRuntime.animState = 'idle';
        audioSystem.setEngineRunning(false);
        // Save vehicle state back to store
        set({
          isDriving: false,
          ownedVehicles: state.ownedVehicles.map((o) =>
            o.vehicleId === state.activeVehicleId
              ? { ...o, fuel: Math.round(vehicleRuntime.fuel), condition: Math.round(vehicleRuntime.condition) }
              : o,
          ),
        });
        state.showToast('Đã xuống xe.', 1600);
        return;
      }
      const dist = Math.hypot(playerRuntime.x - vehicleRuntime.x, playerRuntime.z - vehicleRuntime.z);
      if (dist > 6.5) {
        // Summon vehicle gently nearby if far away? Better UX: tell player distance or let garage recall
        state.showToast('Hãy lại gần xe hoặc mở Gara để gọi xe về!', 2400);
        return;
      }
      audioSystem.playInteract();
      set({ isDriving: true, activeModal: null });
      state.showToast('Đang lái xe! WASD điều khiển · Space phanh · F xuống xe.', 2800);
    },

    summonVehicle: () => {
      const state = get();
      if (!state.activeVehicleId) {
        state.showToast('Bạn chưa có xe nào để gọi.', 2000);
        return;
      }
      vehicleRuntime.x = Math.min(48, Math.max(-48, playerRuntime.x + 4.2));
      vehicleRuntime.z = Math.min(48, Math.max(-48, playerRuntime.z - 1.6));
      vehicleRuntime.y = getGroundHeightAt(vehicleRuntime.x, vehicleRuntime.z);
      vehicleRuntime.yaw = -Math.PI / 2;
      vehicleRuntime.speed = 0;
      vehicleRuntime.steerAngle = 0;
      audioSystem.playInteract();
      state.showToast('Đã gọi xe đến gần bạn! Nhấn F để lái.', 2400);
    },

    syncVehicleHud: (speed, fuel, condition) => {
      set({
        vehicleHud: {
          speed: Math.round(Math.abs(speed) * 3.6), // m/s -> km/h display
          fuel: Math.round(fuel),
          condition: Math.round(condition),
        },
      });
    },

    // ================= SKILLS & ACHIEVEMENTS =================
    upgradeSkill: (category) => {
      const s = get().skills;
      if (s.pointsAvailable <= 0) {
        get().showToast('Chưa có điểm kỹ năng! Hãy lên cấp để nhận thêm.', 2200);
        return false;
      }
      if (s[category] >= 5) {
        get().showToast('Kỹ năng này đã đạt cấp tối đa (5).', 2200);
        return false;
      }
      set({
        skills: {
          ...s,
          [category]: s[category] + 1,
          pointsAvailable: s.pointsAvailable - 1,
        },
      });
      audioSystem.playReward();
      get().evaluateAchievements();
      return true;
    },

    evaluateAchievements: () => {
      const s = get();
      const totalWealth = s.playerStats.money + s.bankBalance;
      const completedQuests = s.quests.filter((q) => q.status === 'completed').length;
      const talkedNpcs = Object.values(s.relationships).filter((r) => r.conversations > 0).length;
      const spentSkillPoints =
        s.skills.business +
        s.skills.technology +
        s.skills.communication +
        s.skills.driving +
        s.skills.lifestyle;

      const checks: Record<string, boolean> = {
        'ach-welcome': s.quests.some((q) => q.id === 'quest-welcome' && q.rewardClaimed),
        'ach-explorer': s.exploredDistricts.length >= 4,
        'ach-social': talkedNpcs >= 4,
        'ach-fashion': s.inventory.filter((e) => ITEM_MAP[e.itemId]?.category === 'clothing').length >= 2,
        'ach-career': Boolean(s.career.currentJobId),
        'ach-hardworker': s.career.shiftsCompleted >= 3,
        'ach-driver': s.ownedVehicles.length >= 1,
        'ach-homeowner': s.properties.length >= 1,
        'ach-wealthy': totalWealth >= 10000,
        'ach-saver': s.transactions.some((t) => t.type === 'deposit'),
        'ach-skilled': spentSkillPoints >= 3,
        'ach-quest-master': completedQuests >= 3,
      };

      const newlyUnlocked = ACHIEVEMENTS_CATALOG.filter(
        (a) => checks[a.id] && !s.unlockedAchievements.includes(a.id),
      );
      if (newlyUnlocked.length === 0) return;

      const nextList = [...s.unlockedAchievements, ...newlyUnlocked.map((a) => a.id)];
      set({ unlockedAchievements: nextList });
      for (const a of newlyUnlocked) {
        grantXpAndMoney(a.rewardMoney, a.rewardXp, `Thành tựu: ${a.title}`);
        get().pushNotification(`Thành tựu mới: ${a.title}`, a.description, 'reward');
      }
      audioSystem.playReward();
    },

    // ================= NOTIFICATIONS & UX =================
    showToast: (message, durationMs = 2800) => {
      if (toastTimer !== null && typeof window !== 'undefined') {
        window.clearTimeout(toastTimer);
      }
      set({ toastMessage: message });
      if (typeof window !== 'undefined') {
        toastTimer = window.setTimeout(() => {
          set({ toastMessage: null });
          toastTimer = null;
        }, durationMs);
      }
    },

    pushNotification: (title, body, kind = 'info') => {
      const entry: NotificationEntry = {
        id: nextId('notif'),
        title,
        body,
        kind,
        timestamp: Date.now(),
      };
      set((state) => ({ notifications: [entry, ...state.notifications].slice(0, 4) }));
      window.setTimeout(() => {
        get().dismissNotification(entry.id);
      }, 4800);
    },

    dismissNotification: (id) => {
      set((state) => ({ notifications: state.notifications.filter((n) => n.id !== id) }));
    },

    nextTutorial: () => set((state) => ({ tutorialIndex: state.tutorialIndex + 1 })),
    dismissTutorials: () => set({ tutorialDismissed: true }),

    // ================= V3 GTA SANDBOX SYSTEMS =================
    addFactionRep: (faction, delta) => {
      set((s) => ({
        factions: {
          ...s.factions,
          [faction]: Math.max(0, Math.min(500, (s.factions[faction] || 0) + delta)),
        },
      }));
    },

    triggerWantedEvent: (heatDelta, reason, x, z) => {
      const s = get();
      const px = x ?? playerRuntime.x;
      const pz = z ?? playerRuntime.z;
      const prevLevel = s.wanted.level;
      const nextWanted = addWantedHeat(s.wanted, heatDelta, reason, px, pz);
      const nextPolice = s.policeUnits.map((p) => {
        const shouldActivate = p.id === 'pol-car-3' ? nextWanted.level >= 3 : true;
        return {
          ...p,
          active: p.active || shouldActivate,
          aiState: nextWanted.level > 0 && p.aiState === 'patrol' ? ('investigate' as const) : p.aiState,
          targetX: nextWanted.level > 0 ? px : p.targetX,
          targetZ: nextWanted.level > 0 ? pz : p.targetZ,
        };
      });
      set({ wanted: nextWanted, policeUnits: nextPolice });
      if (heatDelta > 0) {
        get().addFactionRep('police_attention', Math.round(heatDelta * 0.25));
      }
      if (nextWanted.level > prevLevel) {
        s.pushNotification(
          `TRUY NÃ ${nextWanted.level} SAO!`,
          `${reason} — Hãy cắt đuôi cảnh sát để thoát truy nã.`,
          'warning',
        );
        audioSystem.playNotification();
      }
    },

    attemptStealVehicle: (trafficId) => {
      const s = get();
      if (s.activeTheft || s.isDriving) return;
      const tv = s.trafficVehicles.find((v) => v.id === trafficId);
      if (!tv) return;
      const check = canStealVehicle(tv);
      if (!check.allowed) {
        s.showToast(check.reason || 'Xe được bảo vệ.', 2400);
        return;
      }
      const duration = getTheftDuration(tv.category);
      set({
        activeTheft: {
          trafficId: tv.id,
          vehicleId: tv.vehicleId,
          name: tv.name,
          category: tv.category,
          duration,
          elapsed: 0,
          ownerLabel: tv.ownerLabel,
        },
      });
      s.showToast(`Đang mở khóa ${tv.name}... (Di chuyển để hủy)`, 1800);
    },

    cancelTheft: () => {
      if (get().activeTheft) set({ activeTheft: null });
    },

    completeTheft: (trafficId) => {
      const s = get();
      const tv = s.trafficVehicles.find((v) => v.id === trafficId);
      if (!tv) {
        set({ activeTheft: null });
        return;
      }
      const spec = VEHICLES_CATALOG.find((v) => v.id === tv.vehicleId);
      if (!spec) {
        set({ activeTheft: null });
        return;
      }

      // Transfer directly into the existing single vehicle controller!
      vehicleRuntime.x = tv.x;
      vehicleRuntime.z = tv.z;
      vehicleRuntime.y = getGroundHeightAt(tv.x, tv.z);
      vehicleRuntime.yaw = tv.yaw;
      vehicleRuntime.speed = 0;
      vehicleRuntime.steerAngle = 0;
      vehicleRuntime.fuel = spec.fuelCapacity;
      vehicleRuntime.condition = 96;

      playerRuntime.x = tv.x;
      playerRuntime.z = tv.z;
      playerRuntime.yaw = tv.yaw;

      const existing = s.ownedVehicles.find((o) => o.vehicleId === tv.vehicleId);
      const updatedOwned = existing
        ? s.ownedVehicles.map((o) =>
            o.vehicleId === tv.vehicleId
              ? { ...o, color: tv.color, isStolen: true, stolenFrom: tv.ownerLabel, isImpounded: false }
              : o,
          )
        : [
            ...s.ownedVehicles,
            {
              vehicleId: tv.vehicleId,
              color: tv.color,
              fuel: spec.fuelCapacity,
              condition: 96,
              delivered: true,
              deliverySpot: 'city' as const,
              isStolen: true,
              stolenFrom: tv.ownerLabel,
              isImpounded: false,
            },
          ];

      const record: StolenVehicleRecord = {
        trafficId: tv.id,
        vehicleId: tv.vehicleId,
        name: tv.name,
        stolenAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        status: 'active',
      };

      set({
        activeTheft: null,
        trafficVehicles: s.trafficVehicles.filter((v) => v.id !== trafficId),
        ownedVehicles: updatedOwned,
        activeVehicleId: tv.vehicleId,
        isDriving: true,
        vehicleHud: { speed: 0, fuel: spec.fuelCapacity, condition: 96 },
        stolenRecords: [record, ...s.stolenRecords].slice(0, 12),
      });
      get().addFactionRep('underworld', 18);
      const heatAmt = tv.category === 'luxury' ? 145 : tv.category === 'sport' ? 120 : 75;
      get().triggerWantedEvent(heatAmt, `Người dân báo án chiếm xe ${tv.name}!`, tv.x, tv.z);
      s.showToast(`Đã chiếm xe ${tv.name}! Cẩn thận cảnh sát đang tuần tra.`, 3000);
    },

    clearWantedAtPolice: () => {
      const s = get();
      if (s.wanted.level === 0) {
        s.showToast('Hồ sơ của bạn hiện đang trong sạch.', 2000);
        return false;
      }
      const civLevel = computeFactionLevel(s.factions.civilian).level;
      const discount = civLevel >= 4 ? 0.8 : 1;
      const fee = Math.round(calculateJailFine(s.wanted.level, false) * 0.85 * discount);
      if (!s.spendCash(fee, 'Đóng phạt trình diện tại Sở Cảnh Sát')) return false;
      set({
        wanted: {
          ...s.wanted,
          level: 0,
          heat: 0,
          isSpotted: false,
          searchTimer: 0,
          lastKnownX: null,
          lastKnownZ: null,
          arrestProgress: 0,
          totalFinesPaid: s.wanted.totalFinesPaid + fee,
        },
        policeUnits: s.policeUnits.map((p) => ({
          ...p,
          aiState: 'return',
          active: p.id === 'pol-car-3' ? false : p.active,
        })),
      });
      s.showToast('Đã nộp phạt và xóa toàn bộ sao truy nã!', 2400);
      return true;
    },

    executeArrest: () => {
      const s = get();
      const activeVeh = s.ownedVehicles.find((o) => o.vehicleId === s.activeVehicleId);
      const hadStolen = Boolean(activeVeh?.isStolen);
      const fine = calculateJailFine(s.wanted.level, hadStolen);
      const actualPaid = Math.min(s.playerStats.money, fine);

      // Transfer player cleanly to Police Station release sidewalk
      playerRuntime.x = POLICE_JAIL_RELEASE_POS[0];
      playerRuntime.z = POLICE_JAIL_RELEASE_POS[1];
      playerRuntime.y = getGroundHeightAt(playerRuntime.x, playerRuntime.z);
      playerRuntime.vx = 0;
      playerRuntime.vz = 0;
      playerRuntime.speed = 0;
      playerRuntime.animState = 'idle';
      audioSystem.setEngineRunning(false);

      const updatedVehicles = hadStolen
        ? s.ownedVehicles.map((o) =>
            o.vehicleId === s.activeVehicleId ? { ...o, isImpounded: true } : o,
          )
        : s.ownedVehicles;

      set({
        isDriving: false,
        activeTheft: null,
        activeActivity: null,
        activeModal: null,
        playerStats: {
          ...s.playerStats,
          money: Math.max(0, s.playerStats.money - actualPaid),
        },
        transactions:
          actualPaid > 0
            ? [
                {
                  id: nextId('tx'),
                  type: 'expense' as const,
                  amount: actualPaid,
                  description: 'Tiền phạt tạm giữ tại Sở Cảnh Sát',
                  timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
                },
                ...s.transactions,
              ].slice(0, 40)
            : s.transactions,
        ownedVehicles: updatedVehicles,
        stolenRecords: hadStolen
          ? s.stolenRecords.map((r) =>
              r.vehicleId === s.activeVehicleId ? { ...r, status: 'impounded' as const } : r,
            )
          : s.stolenRecords,
        arrestOverlay: {
          finePaid: actualPaid,
          wantedLevelCleared: s.wanted.level,
          impoundedVehicleName: hadStolen
            ? VEHICLES_CATALOG.find((v) => v.id === s.activeVehicleId)?.name || 'Xe chiếm đoạt'
            : null,
          timestamp: Date.now(),
        },
        wanted: {
          ...s.wanted,
          level: 0,
          heat: 0,
          isSpotted: false,
          searchTimer: 0,
          lastKnownX: null,
          lastKnownZ: null,
          arrestProgress: 0,
          timesArrested: s.wanted.timesArrested + 1,
          totalFinesPaid: s.wanted.totalFinesPaid + actualPaid,
        },
        policeUnits: INITIAL_POLICE_UNITS.map((p) => ({
          ...p,
          patrolRoute: p.patrolRoute.map((wp) => [wp[0], wp[1]] as [number, number]),
        })),
      });
    },

    dismissArrestOverlay: () => set({ arrestOverlay: null }),

    payImpoundFee: (vehicleId) => {
      const s = get();
      const targets = vehicleId
        ? s.ownedVehicles.filter((o) => o.vehicleId === vehicleId && o.isImpounded)
        : s.ownedVehicles.filter((o) => o.isImpounded);
      if (targets.length === 0) {
        s.showToast('Không có phương tiện nào đang bị tạm giữ.', 2000);
        return false;
      }
      const fee = 350 * targets.length;
      if (!s.spendCash(fee, 'Phí chuộc xe tạm giữ tại Sở Cảnh Sát')) return false;
      const ids = new Set(targets.map((t) => t.vehicleId));
      set({
        ownedVehicles: s.ownedVehicles.map((o) =>
          ids.has(o.vehicleId) ? { ...o, isImpounded: false, isStolen: false } : o,
        ),
        stolenRecords: s.stolenRecords.map((r) =>
          ids.has(r.vehicleId) ? { ...r, status: 'cleared' as const } : r,
        ),
      });
      s.showToast('Đã chuộc xe thành công! Bạn có thể gọi xe từ Gara.', 2400);
      return true;
    },

    clearStolenFlag: (vehicleId) => {
      const s = get();
      const owned = s.ownedVehicles.find((o) => o.vehicleId === vehicleId);
      if (!owned || !owned.isStolen) {
        s.showToast('Xe này đã có giấy tờ hợp pháp.', 2000);
        return false;
      }
      const uwLevel = computeFactionLevel(s.factions.underworld).level;
      const fee = uwLevel >= 3 ? 480 : 650;
      if (!s.spendCash(fee, 'Đổi biển số hợp pháp hóa phương tiện')) return false;
      set({
        ownedVehicles: s.ownedVehicles.map((o) =>
          o.vehicleId === vehicleId ? { ...o, isStolen: false } : o,
        ),
        stolenRecords: s.stolenRecords.map((r) =>
          r.vehicleId === vehicleId ? { ...r, status: 'cleared' as const } : r,
        ),
      });
      s.showToast('Đã đổi biển số hợp pháp cho phương tiện!', 2400);
      return true;
    },

    startActivity: (kind, defId) => {
      const s = get();
      if (kind === 'race') {
        const def = STREET_RACES.find((r) => r.id === defId);
        if (!def) return;
        const start = def.checkpoints[0];
        const nextCp = def.checkpoints[1] || start;
        const activity: ActiveActivityState = {
          kind: 'race',
          defId: def.id,
          title: def.title,
          stage: 'countdown',
          countdownSec: 3,
          elapsedSec: 0,
          timeLimitSec: def.timeLimitSec,
          checkpointIdx: 1,
          totalCheckpoints: def.checkpoints.length,
          targetX: nextCp[0],
          targetZ: nextCp[1],
          targetLabel: `Trạm 1/${def.checkpoints.length}`,
          rewardMoney: def.rewardMoney,
          rewardXp: def.rewardXp,
          raceRank: 1,
          opponents: def.opponents.map((o, idx) => ({
            name: o.name,
            color: o.color,
            category: o.category,
            x: start[0] + (idx === 0 ? -2.8 : 2.8),
            z: start[1] + 2,
            yaw: Math.PI / 2,
            cpIdx: 1,
            speed: o.speed,
            finished: false,
          })),
        };
        set({
          activeActivity: activity,
          activeModal: null,
          waypoint: { x: nextCp[0], z: nextCp[1], label: `Đua: ${def.title}` },
        });
        s.showToast(`Bắt đầu "${def.title}"! Tiến đến các vòng sáng kiểm soát.`, 2600);
        return;
      }
      if (kind === 'taxi') {
        const def = TAXI_FARES.find((t) => t.id === defId);
        if (!def) return;
        set({
          activeActivity: {
            kind: 'taxi',
            defId: def.id,
            title: `Taxi · ${def.passengerName}`,
            stage: 'pickup',
            countdownSec: 0,
            elapsedSec: 0,
            timeLimitSec: def.timeLimitSec,
            checkpointIdx: 0,
            totalCheckpoints: 2,
            targetX: def.pickup[0],
            targetZ: def.pickup[1],
            targetLabel: `Đón khách: ${def.pickupLabel}`,
            rewardMoney: def.rewardMoney,
            rewardXp: def.rewardXp,
          },
          activeModal: null,
          waypoint: { x: def.pickup[0], z: def.pickup[1], label: `Đón: ${def.passengerName}` },
        });
        s.showToast(`Cuốc Taxi mới! Hãy đón ${def.passengerName}.`, 2400);
        return;
      }
      if (kind === 'delivery') {
        const def = DELIVERY_JOBS.find((d) => d.id === defId);
        if (!def) return;
        set({
          activeActivity: {
            kind: 'delivery',
            defId: def.id,
            title: def.title,
            stage: 'pickup',
            countdownSec: 0,
            elapsedSec: 0,
            timeLimitSec: def.timeLimitSec,
            checkpointIdx: 0,
            totalCheckpoints: 2,
            targetX: def.pickup[0],
            targetZ: def.pickup[1],
            targetLabel: `Lấy hàng: ${def.parcelLabel}`,
            rewardMoney: def.rewardMoney,
            rewardXp: def.rewardXp,
          },
          activeModal: null,
          waypoint: { x: def.pickup[0], z: def.pickup[1], label: `Lấy: ${def.parcelLabel}` },
        });
        s.showToast(`Đã nhận đơn giao hàng "${def.title}"!`, 2400);
        return;
      }
      if (kind === 'challenge') {
        const def = DRIVING_CHALLENGES.find((c) => c.id === defId);
        if (!def) return;
        const first = def.checkpoints[0];
        set({
          activeActivity: {
            kind: 'challenge',
            defId: def.id,
            title: def.title,
            stage: 'active',
            countdownSec: 0,
            elapsedSec: 0,
            timeLimitSec: def.timeLimitSec,
            checkpointIdx: 0,
            totalCheckpoints: def.checkpoints.length,
            targetX: first[0],
            targetZ: first[1],
            targetLabel: `Mốc 1/${def.checkpoints.length}`,
            rewardMoney: def.rewardMoney,
            rewardXp: def.rewardXp,
          },
          activeModal: null,
          waypoint: { x: first[0], z: first[1], label: def.title },
        });
        s.showToast(`Bắt đầu thử thách "${def.title}"!`, 2400);
      }
    },

    cancelActivity: () => {
      set({ activeActivity: null });
      get().showToast('Đã hủy hoạt động hiện tại.', 1600);
    },

    collectItem: (collectibleId) => {
      const s = get();
      if (s.collectiblesFound.includes(collectibleId)) return;
      const item = COLLECTIBLES_CATALOG.find((c) => c.id === collectibleId);
      if (!item) return;
      grantXpAndMoney(item.rewardMoney, item.rewardXp, `Thu thập: ${item.label}`);
      set({ collectiblesFound: [...s.collectiblesFound, collectibleId] });
      get().addFactionRep('civilian', 12);
      audioSystem.playReward();
      s.pushNotification(
        'VẬT PHẨM KHÁM PHÁ!',
        `${item.label} (${s.collectiblesFound.length + 1}/${COLLECTIBLES_CATALOG.length}) · +${item.rewardMoney} đ`,
        'reward',
      );
    },

    startCriminalMission: (missionId) => {
      const s = get();
      const def = CRIMINAL_MISSIONS.find((m) => m.id === missionId);
      if (!def) return;
      const prog = s.criminalMissions[missionId];
      const uwLevel = computeFactionLevel(s.factions.underworld).level;
      if (uwLevel < def.requiredUnderworldLevel) {
        s.showToast(`Cần Uy tín Thế giới ngầm Cấp ${def.requiredUnderworldLevel}!`, 2400);
        return;
      }
      if (prog && prog.cooldownUntilMs > Date.now()) {
        s.showToast('Hợp đồng đang trong thời gian hồi, vui lòng thử lại sau.', 2200);
        return;
      }
      const st = def.stages[0];
      set({
        criminalMissions: {
          ...s.criminalMissions,
          [missionId]: {
            missionId,
            status: 'active',
            stageIdx: 0,
            completions: prog?.completions ?? 0,
            cooldownUntilMs: 0,
          },
        },
        activeModal: null,
        waypoint: st.type === 'reach' ? { x: st.x, z: st.z, label: st.label } : s.waypoint,
      });
      if (def.heatAdded > 0 && st.type === 'escape_wanted') {
        get().triggerWantedEvent(def.heatAdded, `Hợp đồng ngầm: ${def.title}`);
      }
      s.pushNotification('HỢP ĐỒNG NGẦM', def.briefing, 'event');
    },

    abandonCriminalMission: (missionId) => {
      const s = get();
      const prog = s.criminalMissions[missionId];
      if (!prog) return;
      set({
        criminalMissions: {
          ...s.criminalMissions,
          [missionId]: { ...prog, status: 'available', stageIdx: 0 },
        },
      });
      s.showToast('Đã hủy hợp đồng ngầm.', 1600);
    },

    openLocation: (locationId) => {
      const loc = CITY_LOCATIONS.find((l) => l.id === locationId);
      if (!loc) return;
      if (loc.kind === 'dealership') {
        get().openDealership(null);
        return;
      }
      if (loc.kind === 'shopping_mall') {
        get().openModal('shop');
        return;
      }
      set({ activeLocationId: locationId, activeModal: 'location_service' });
    },

    performLocationService: (locationId, serviceId) => {
      const s = get();
      const loc = CITY_LOCATIONS.find((l) => l.id === locationId);
      if (!loc) return;
      const srv = loc.services.find((sv) => sv.id === serviceId);
      if (!srv) return;

      if (serviceId === 'open_dealership') {
        get().openDealership(null);
        return;
      }
      if (serviceId === 'enter_showroom') {
        get().enterShowroom();
        return;
      }
      if (serviceId === 'open_shop') {
        get().openModal('shop');
        return;
      }
      if (serviceId === 'open_criminal') {
        get().openModal('criminal');
        return;
      }
      if (serviceId === 'start_taxi' || serviceId === 'start_race') {
        get().openModal('activities');
        return;
      }
      if (serviceId === 'clear_wanted') {
        get().clearWantedAtPolice();
        return;
      }
      if (serviceId === 'impound_release') {
        get().payImpoundFee();
        return;
      }
      if (serviceId === 'repair_vehicle') {
        if (!s.activeVehicleId) {
          s.showToast('Bạn chưa có xe để sửa chữa.', 2000);
          return;
        }
        get().repairVehicle(s.activeVehicleId);
        return;
      }
      if (serviceId === 'clear_stolen') {
        if (!s.activeVehicleId) {
          s.showToast('Bạn chưa chọn phương tiện.', 2000);
          return;
        }
        get().clearStolenFlag(s.activeVehicleId);
        return;
      }
      if (serviceId === 'refuel_vehicle') {
        if (!s.activeVehicleId) {
          s.showToast('Bạn chưa có xe để tiếp nhiên liệu.', 2000);
          return;
        }
        get().refuelVehicle(s.activeVehicleId);
        return;
      }

      if (srv.cost > 0 && !s.spendCash(srv.cost, `${loc.name}: ${srv.label}`)) return;
      if (serviceId === 'eat_meal') {
        set((st) => ({
          playerStats: {
            ...st.playerStats,
            hunger: Math.min(100, st.playerStats.hunger + 55),
            health: Math.min(100, st.playerStats.health + 25),
            energy: Math.min(100, st.playerStats.energy + 15),
          },
        }));
        s.showToast('Bữa ăn tuyệt vời! Đã hồi phục thể lực.', 2200);
      } else if (serviceId === 'gym_workout') {
        grantXpAndMoney(0, 40, 'Tập luyện tại Gym');
        set((st) => ({
          playerStats: {
            ...st.playerStats,
            health: Math.min(100, st.playerStats.health + 35),
            energy: Math.max(10, st.playerStats.energy - 15),
          },
        }));
        get().addFactionRep('civilian', 8);
        s.showToast('Tập luyện hoàn tất! +40 XP & +35 Sức khỏe.', 2200);
      } else if (serviceId === 'club_relax') {
        set((st) => ({
          playerStats: {
            ...st.playerStats,
            energy: Math.min(100, st.playerStats.energy + 45),
          },
        }));
        get().addFactionRep('underworld', 20);
        s.showToast('Đã kết nối thêm mối quan hệ Thế giới ngầm (+20).', 2200);
      } else if (serviceId === 'watch_movie') {
        grantXpAndMoney(0, 25, 'Xem phim tại StarCine');
        set((st) => ({
          playerStats: {
            ...st.playerStats,
            energy: Math.min(100, st.playerStats.energy + 50),
          },
        }));
        get().addFactionRep('civilian', 15);
        s.showToast('Bộ phim thật tuyệt vời! +50 Năng lượng & +25 XP.', 2200);
      } else if (serviceId === 'buy_snack') {
        set((st) => ({
          playerStats: {
            ...st.playerStats,
            hunger: Math.min(100, st.playerStats.hunger + 35),
            energy: Math.min(100, st.playerStats.energy + 25),
          },
        }));
        s.showToast('Đã dùng combo đồ ăn nhanh & nước tăng lực!', 2000);
      } else if (serviceId === 'buy_medkit') {
        set((st) => ({
          playerStats: {
            ...st.playerStats,
            health: Math.min(100, st.playerStats.health + 55),
          },
        }));
        s.showToast('Đã sử dụng bộ sơ cứu! +55 Sức khỏe.', 2000);
      }
    },

    stepSandbox: (dt) => {
      const s = get();
      if (s.gamePhase !== 'playing' || s.viewMode !== 'play' || s.activeModal || s.inShowroomInterior) {
        return;
      }

      const px = playerRuntime.x;
      const pz = playerRuntime.z;
      const pSpeed = s.isDriving ? Math.abs(vehicleRuntime.speed) : playerRuntime.speed;

      // 1. Vehicle theft progress check
      if (s.activeTheft) {
        if (playerRuntime.speed > 2.2) {
          set({ activeTheft: null });
          s.showToast('Đã hủy mở khóa xe.', 1200);
        } else {
          const nextElapsed = s.activeTheft.elapsed + dt;
          if (nextElapsed >= s.activeTheft.duration) {
            get().completeTheft(s.activeTheft.trafficId);
          } else {
            set({ activeTheft: { ...s.activeTheft, elapsed: nextElapsed } });
          }
        }
      }

      // 2. Police AI + LOS Wanted + Arrest Check
      let anySpotted = false;
      const nextPolice = s.policeUnits.map((unit) => {
        if (!unit.active) return unit;
        const res = stepPoliceUnitAI(unit, px, pz, s.wanted, dt);
        if (res.seesPlayer) anySpotted = true;
        return res.unit;
      });
      let nextWanted = stepWantedSystem(s.wanted, px, pz, anySpotted, dt);
      const arrest = stepArrestMeter(nextWanted, nextPolice, px, pz, pSpeed, dt);
      nextWanted = { ...nextWanted, arrestProgress: arrest.arrestProgress };
      if (arrest.busted) {
        get().executeArrest();
        return;
      }

      // 3. Auto-collect world collectibles on close proximity
      let nextCollectibles = s.collectiblesFound;
      for (const col of COLLECTIBLES_CATALOG) {
        if (!nextCollectibles.includes(col.id) && Math.hypot(px - col.x, pz - col.z) < 2.6) {
          get().collectItem(col.id);
          nextCollectibles = get().collectiblesFound;
        }
      }

      // 4. Street Activity Loop (Race / Taxi / Delivery / Challenge)
      let nextActivity = s.activeActivity;
      let nextCompleted = s.completedActivities;
      if (nextActivity) {
        if (nextActivity.stage === 'countdown') {
          const cd = nextActivity.countdownSec - dt;
          nextActivity =
            cd <= 0
              ? { ...nextActivity, stage: 'active', countdownSec: 0 }
              : { ...nextActivity, countdownSec: cd };
        } else {
          const elapsed = nextActivity.elapsedSec + dt;
          if (elapsed >= nextActivity.timeLimitSec) {
            s.showToast(`Hết giờ "${nextActivity.title}"! Thử lại nhé.`, 2600);
            nextActivity = null;
          } else {
            nextActivity = { ...nextActivity, elapsedSec: elapsed };
            if (nextActivity.kind === 'race') {
              const def = STREET_RACES.find((r) => r.id === nextActivity!.defId);
              if (def) {
                nextActivity = stepRaceOpponents(nextActivity, def.checkpoints, px, pz, dt);
                const d = Math.hypot(px - nextActivity.targetX, pz - nextActivity.targetZ);
                if (d < 6.0) {
                  if (nextActivity.checkpointIdx + 1 >= def.checkpoints.length) {
                    const rankBonus = nextActivity.raceRank === 1 ? 1 : nextActivity.raceRank === 2 ? 0.75 : 0.5;
                    const money = Math.round(def.rewardMoney * rankBonus);
                    grantXpAndMoney(money, def.rewardXp, `Đua xe Hạng ${nextActivity.raceRank}: ${def.title}`);
                    get().addFactionRep('racing', def.repDelta);
                    s.pushNotification(
                      `HOÀN THÀNH HẠNG ${nextActivity.raceRank}/3!`,
                      `${def.title} · +${money} đ · +${def.rewardXp} XP`,
                      'reward',
                    );
                    nextCompleted = Array.from(new Set([...nextCompleted, def.id]));
                    nextActivity = null;
                  } else {
                    const ni = nextActivity.checkpointIdx + 1;
                    const ncp = def.checkpoints[ni];
                    nextActivity = {
                      ...nextActivity,
                      checkpointIdx: ni,
                      targetX: ncp[0],
                      targetZ: ncp[1],
                      targetLabel: `Trạm ${ni}/${def.checkpoints.length}`,
                    };
                    set({ waypoint: { x: ncp[0], z: ncp[1], label: `Trạm ${ni}/${def.checkpoints.length}` } });
                    audioSystem.playInteract();
                  }
                }
              }
            } else if (nextActivity.kind === 'taxi' || nextActivity.kind === 'delivery') {
              const d = Math.hypot(px - nextActivity.targetX, pz - nextActivity.targetZ);
              if (d < 5.5) {
                if (nextActivity.stage === 'pickup') {
                  const dropDef =
                    nextActivity.kind === 'taxi'
                      ? TAXI_FARES.find((t) => t.id === nextActivity!.defId)
                      : DELIVERY_JOBS.find((t) => t.id === nextActivity!.defId);
                  if (dropDef) {
                    nextActivity = {
                      ...nextActivity,
                      stage: 'active',
                      checkpointIdx: 1,
                      targetX: dropDef.dropoff[0],
                      targetZ: dropDef.dropoff[1],
                      targetLabel: `Trả tại: ${dropDef.dropoffLabel}`,
                    };
                    set({ waypoint: { x: dropDef.dropoff[0], z: dropDef.dropoff[1], label: dropDef.dropoffLabel } });
                    s.showToast(
                      nextActivity.kind === 'taxi'
                        ? 'Đã đón khách! Hãy đưa khách đến điểm hẹn.'
                        : 'Đã lấy kiện hàng! Giao ngay trước khi hết giờ.',
                      2400,
                    );
                    audioSystem.playInteract();
                  }
                } else {
                  const speedBonus = elapsed < nextActivity.timeLimitSec * 0.65 ? 1.2 : 1;
                  const money = Math.round(nextActivity.rewardMoney * speedBonus);
                  grantXpAndMoney(money, nextActivity.rewardXp, nextActivity.title);
                  get().addFactionRep('civilian', 20);
                  s.pushNotification('HOÀN THÀNH CÔNG VIỆC!', `${nextActivity.title} · +${money} đ`, 'reward');
                  nextCompleted = Array.from(new Set([...nextCompleted, nextActivity.defId]));
                  nextActivity = null;
                }
              }
            } else if (nextActivity.kind === 'challenge') {
              const def = DRIVING_CHALLENGES.find((c) => c.id === nextActivity!.defId);
              if (def) {
                const d = Math.hypot(px - nextActivity.targetX, pz - nextActivity.targetZ);
                const parkedOk = def.kind !== 'parking' || pSpeed < 2.0;
                if (d < 5.5 && parkedOk) {
                  if (nextActivity.checkpointIdx + 1 >= def.checkpoints.length) {
                    grantXpAndMoney(def.rewardMoney, def.rewardXp, def.title);
                    get().addFactionRep('racing', 28);
                    s.pushNotification('THỬ THÁCH HOÀN TẤT!', `${def.title} · +${def.rewardMoney} đ`, 'reward');
                    nextCompleted = Array.from(new Set([...nextCompleted, def.id]));
                    nextActivity = null;
                  } else {
                    const ni = nextActivity.checkpointIdx + 1;
                    const ncp = def.checkpoints[ni];
                    nextActivity = {
                      ...nextActivity,
                      checkpointIdx: ni,
                      targetX: ncp[0],
                      targetZ: ncp[1],
                      targetLabel: `Mốc ${ni + 1}/${def.checkpoints.length}`,
                    };
                    set({ waypoint: { x: ncp[0], z: ncp[1], label: `Mốc ${ni + 1}` } });
                    audioSystem.playInteract();
                  }
                }
              }
            }
          }
        }
      }

      // 5. Criminal Mission Stage Progress
      let nextMissions = s.criminalMissions;
      for (const def of CRIMINAL_MISSIONS) {
        const prog = nextMissions[def.id];
        if (!prog || prog.status !== 'active') continue;
        const st = def.stages[prog.stageIdx];
        if (!st) continue;
        const done =
          st.type === 'escape_wanted'
            ? nextWanted.level === 0
            : Math.hypot(px - st.x, pz - st.z) <= st.radius;
        if (done) {
          if (prog.stageIdx + 1 >= def.stages.length) {
            grantXpAndMoney(def.rewardMoney, def.rewardXp, `Hợp đồng ngầm: ${def.title}`);
            get().addFactionRep('underworld', def.underworldRep);
            s.pushNotification(
              'HỢP ĐỒNG HOÀN TẤT!',
              `${def.title} · +${def.rewardMoney} đ · +${def.underworldRep} Ngầm`,
              'reward',
            );
            nextMissions = {
              ...nextMissions,
              [def.id]: {
                ...prog,
                status: 'completed',
                stageIdx: 0,
                completions: prog.completions + 1,
                cooldownUntilMs: Date.now() + def.cooldownSec * 1000,
              },
            };
          } else {
            const ni = prog.stageIdx + 1;
            const ns = def.stages[ni];
            nextMissions = {
              ...nextMissions,
              [def.id]: { ...prog, stageIdx: ni },
            };
            if (ns.type === 'reach') {
              set({ waypoint: { x: ns.x, z: ns.z, label: ns.label } });
            } else if (def.heatAdded > 0) {
              nextWanted = addWantedHeat(nextWanted, def.heatAdded * 0.5, def.title, px, pz);
            }
            s.showToast(`Giai đoạn tiếp theo: ${ns.label}`, 2400);
          }
        }
      }

      set({
        policeUnits: nextPolice,
        wanted: nextWanted,
        activeActivity: nextActivity,
        completedActivities: nextCompleted,
        criminalMissions: nextMissions,
      });
    },
  };
});

export { DISTRICTS };
