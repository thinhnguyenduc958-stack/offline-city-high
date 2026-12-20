import type { PlayerStats } from '../../data/playerData';
import type {
  BankTransaction,
  CareerState,
  CharacterAppearance,
  EquippedItems,
  GameSettings,
  InventoryEntry,
  MessageEntry,
  NPCRelationship,
  OwnedVehicleState,
  PropertyOwnership,
  QuestDefinitionV2,
  SkillTreeState,
  WeatherType,
  WorldEvent,
} from '../types/gameTypes';
import type {
  CriminalMissionProgress,
  FactionReputationState,
  StolenVehicleRecord,
  WantedState,
} from '../types/sandboxTypes';

export type SaveSlotId = 'autosave' | 'slot-1' | 'slot-2' | 'slot-3';
export const SAVE_SLOTS: SaveSlotId[] = ['autosave', 'slot-1', 'slot-2', 'slot-3'];

const LEGACY_V1_KEY = 'office-life-open-world-save-v1';
const SLOT_PREFIX = 'office-life-open-world-save-v2-';

export interface SaveSlotDataV2 {
  version: 2 | 3;
  slotId: SaveSlotId;
  savedAt: string;
  player: {
    x: number;
    y: number;
    z: number;
    yaw: number;
    distanceTraveled: number;
  };
  stats: PlayerStats;
  bankBalance: number;
  reputation: number;
  appearance: CharacterAppearance;
  inventory: InventoryEntry[];
  equipped: EquippedItems;
  quests: QuestDefinitionV2[];
  relationships: Record<string, NPCRelationship>;
  messages: MessageEntry[];
  transactions: BankTransaction[];
  career: CareerState;
  properties: PropertyOwnership[];
  ownedVehicles: OwnedVehicleState[];
  activeVehicleId: string | null;
  skills: SkillTreeState;
  unlockedAchievements: string[];
  exploredDistricts: string[];
  worldEvents: WorldEvent[];
  weather: WeatherType;
  gameTimeMinutes: number;
  settings: GameSettings;
  // V3 GTA Sandbox optional fields (safe backward-compatible migration from V2)
  wanted?: WantedState;
  stolenRecords?: StolenVehicleRecord[];
  completedActivities?: string[];
  collectiblesFound?: string[];
  criminalMissions?: Record<string, CriminalMissionProgress>;
  factions?: FactionReputationState;
  vehicleLastPos?: { x: number; z: number; yaw: number } | null;
}

export interface SaveSlotSummary {
  slotId: SaveSlotId;
  label: string;
  exists: boolean;
  corrupted: boolean;
  savedAt?: string;
  characterName?: string;
  level?: number;
  totalMoney?: number;
  district?: string;
}

export const SLOT_LABELS: Record<SaveSlotId, string> = {
  autosave: 'Tự động lưu',
  'slot-1': 'Ô lưu 1',
  'slot-2': 'Ô lưu 2',
  'slot-3': 'Ô lưu 3',
};

function getKey(slotId: SaveSlotId): string {
  return `${SLOT_PREFIX}${slotId}`;
}

export function isValidSaveV2(data: unknown): data is SaveSlotDataV2 {
  if (!data || typeof data !== 'object') return false;
  const d = data as Partial<SaveSlotDataV2>;
  return (
    (d.version === 2 || d.version === 3) &&
    typeof d.savedAt === 'string' &&
    Boolean(d.player && Number.isFinite(d.player.x) && Number.isFinite(d.player.z)) &&
    Boolean(d.stats && Number.isFinite(d.stats.money) && Number.isFinite(d.stats.level)) &&
    Array.isArray(d.quests)
  );
}

export function writeSaveSlot(slotId: SaveSlotId, payload: SaveSlotDataV2): boolean {
  try {
    window.localStorage.setItem(getKey(slotId), JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function readSaveSlot(slotId: SaveSlotId): {
  data: SaveSlotDataV2 | null;
  corrupted: boolean;
} {
  try {
    const raw = window.localStorage.getItem(getKey(slotId));
    if (!raw) return { data: null, corrupted: false };
    const parsed = JSON.parse(raw);
    if (!isValidSaveV2(parsed)) {
      return { data: null, corrupted: true };
    }
    return { data: parsed, corrupted: false };
  } catch {
    return { data: null, corrupted: true };
  }
}

export function deleteSaveSlot(slotId: SaveSlotId): void {
  try {
    window.localStorage.removeItem(getKey(slotId));
  } catch {
    // ignore storage errors
  }
}

export function listSaveSlots(): SaveSlotSummary[] {
  return SAVE_SLOTS.map((slotId) => {
    const { data, corrupted } = readSaveSlot(slotId);
    if (!data) {
      return {
        slotId,
        label: SLOT_LABELS[slotId],
        exists: false,
        corrupted,
      };
    }
    return {
      slotId,
      label: SLOT_LABELS[slotId],
      exists: true,
      corrupted: false,
      savedAt: data.savedAt,
      characterName: data.appearance?.name || data.stats.name,
      level: data.stats.level,
      totalMoney: data.stats.money + (data.bankBalance || 0),
    };
  });
}

export function findMostRecentSaveSlot(): SaveSlotDataV2 | null {
  let latest: SaveSlotDataV2 | null = null;
  let latestTime = 0;

  for (const slotId of SAVE_SLOTS) {
    const { data } = readSaveSlot(slotId);
    if (!data) continue;
    const t = Date.parse(data.savedAt) || 0;
    if (!latest || t >= latestTime) {
      latest = data;
      latestTime = t;
    }
  }

  return latest;
}

export function hasAnySave(): boolean {
  if (typeof window === 'undefined') return false;
  if (findMostRecentSaveSlot() !== null) return true;
  try {
    return Boolean(window.localStorage.getItem(LEGACY_V1_KEY));
  } catch {
    return false;
  }
}

export function readLegacyV1Save(): {
  player: { x: number; y: number; z: number; yaw: number; distanceTraveled: number };
  stats: PlayerStats;
} | null {
  try {
    const raw = window.localStorage.getItem(LEGACY_V1_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.version === 1 && parsed?.player && parsed?.stats) {
      return { player: parsed.player, stats: parsed.stats };
    }
    return null;
  } catch {
    return null;
  }
}
