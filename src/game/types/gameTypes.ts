import type { DistrictId } from '../../types/city';

export type GamePhase = 'title' | 'creator' | 'playing' | 'paused';
export type ViewMode = 'play' | 'map';
export type CameraMode = 'third' | 'first';
export type PlayerAnimState = 'idle' | 'walk' | 'run' | 'jump' | 'land' | 'drive';

export type GenderPresentation = 'male' | 'female' | 'neutral';
export type HairstyleId = 'short' | 'quiff' | 'bob' | 'ponytail';
export type FacePresetId = 'classic' | 'friendly' | 'sharp';
export type OutfitId =
  | 'casual_navy'
  | 'exec_charcoal'
  | 'tech_teal'
  | 'creative_amber'
  | 'sport_emerald'
  | 'street_burgundy';
export type AccessoryId = 'none' | 'glasses' | 'cap' | 'backpack' | 'headphones' | 'watch';

export interface CharacterAppearance {
  name: string;
  gender: GenderPresentation;
  hairstyle: HairstyleId;
  hairColor: string;
  skinTone: string;
  facePreset: FacePresetId;
  outfitId: OutfitId;
  accessory: AccessoryId;
}

export type ItemCategory =
  | 'clothing'
  | 'accessory'
  | 'consumable'
  | 'document'
  | 'quest'
  | 'misc';
export type ItemRarity = 'common' | 'uncommon' | 'rare' | 'epic';
export type EquipSlot = 'outfit' | 'accessory';

export interface ItemEffect {
  health?: number;
  energy?: number;
  hunger?: number;
  xp?: number;
  speedBonus?: number;
  salaryBonus?: number;
}

export interface ItemDefinition {
  id: string;
  name: string;
  category: ItemCategory;
  rarity: ItemRarity;
  description: string;
  price: number;
  stackable: boolean;
  droppable: boolean;
  equipSlot?: EquipSlot;
  outfitId?: OutfitId;
  accessoryId?: AccessoryId;
  effect?: ItemEffect;
}

export interface InventoryEntry {
  itemId: string;
  quantity: number;
}

export interface EquippedItems {
  outfit: string | null; // itemId
  accessory: string | null; // itemId
}

export type QuestCategory = 'main' | 'side' | 'daily';
export type QuestStatus = 'locked' | 'active' | 'completed' | 'failed';

export interface QuestObjectiveV2 {
  id: string;
  label: string;
  completed: boolean;
  optional?: boolean;
  target?: number;
  progress?: number;
}

export interface QuestDefinitionV2 {
  id: string;
  title: string;
  description: string;
  category: QuestCategory;
  status: QuestStatus;
  prerequisites: string[];
  rewardMoney: number;
  rewardXp: number;
  rewardItemId?: string;
  rewardReputation?: number;
  objectives: QuestObjectiveV2[];
  canRetry?: boolean;
  rewardClaimed: boolean;
}

export interface DialogueChoice {
  id: string;
  label: string;
  nextNodeId: string | null;
  friendshipDelta?: number;
  professionalDelta?: number;
  reputationDelta?: number;
  moneyDelta?: number;
  xpDelta?: number;
  completeQuestObjective?: { questId: string; objectiveId: string };
  claimQuestReward?: string;
  startQuestId?: string;
  unlockMessage?: { senderId: string; text: string };
  toast?: string;
}

export interface DialogueNode {
  id: string;
  speaker: string;
  text: string;
  choices: DialogueChoice[];
}

export interface NPCRelationship {
  npcId: string;
  friendship: number; // 0..100
  professional: number; // 0..100
  conversations: number;
  lastTalkedAt?: string;
}

export interface MessageEntry {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  fromPlayer?: boolean;
  read: boolean;
}

export interface BankTransaction {
  id: string;
  type: 'income' | 'expense' | 'deposit' | 'withdraw';
  amount: number;
  description: string;
  timestamp: string;
}

export type CareerTrackId = 'business' | 'technology' | 'commercial' | 'management';

export interface JobRole {
  id: string;
  track: CareerTrackId;
  title: string;
  company: string;
  levelRequired: number;
  minSkill?: { category: SkillCategory; level: number };
  salaryPerShift: number;
  energyCost: number;
  shiftObjective: string;
  interviewQuestion: string;
  interviewOptions: Array<{ label: string; correct: boolean }>;
  nextRoleId?: string;
}

export interface CareerState {
  currentJobId: string | null;
  performance: number; // 0..100
  shiftsCompleted: number;
  promotions: number;
  shiftReady: boolean;
  activeShiftDistrictId: DistrictId | null;
}

export type FurnitureId = 'desk' | 'sofa' | 'plant' | 'monitor' | 'lamp' | 'bookshelf';

export interface FurnitureDefinition {
  id: FurnitureId;
  name: string;
  price: number;
  color: string;
  description: string;
}

export interface PropertyDefinition {
  id: string;
  name: string;
  districtId: DistrictId;
  buildingId: string;
  type: 'apartment' | 'office' | 'penthouse';
  rentPrice: number;
  buyPrice: number;
  areaSqm: number;
  description: string;
  position: [number, number, number];
}

export interface PropertyOwnership {
  propertyId: string;
  mode: 'rented' | 'owned';
  furniture: FurnitureId[];
}

export type VehicleCategory = 'sedan' | 'suv' | 'sport' | 'luxury' | 'ev';

export interface VehicleDefinition {
  id: string;
  name: string;
  category: VehicleCategory;
  price: number;
  maxSpeed: number;
  acceleration: number;
  handling: number;
  fuelCapacity: number;
  powerHp?: number;
  seats?: number;
  defaultColor: string;
  description: string;
}

export interface OwnedVehicleState {
  vehicleId: string;
  color: string;
  fuel: number; // 0..fuelCapacity
  condition: number; // 0..100
  delivered?: boolean;
  deliverySpot?: 'dealership' | 'garage' | 'city';
  purchasedAt?: string;
  isStolen?: boolean;
  stolenFrom?: string;
  isImpounded?: boolean;
  lastX?: number;
  lastZ?: number;
}

export type WeatherType = 'clear' | 'cloudy' | 'rain';

export interface WorldEvent {
  id: string;
  title: string;
  description: string;
  districtId: DistrictId;
  rewardMoney: number;
  rewardXp: number;
  expiresAtMinute: number;
  completed: boolean;
}

export type SkillCategory =
  | 'business'
  | 'technology'
  | 'communication'
  | 'driving'
  | 'lifestyle';

export interface SkillTreeState {
  business: number; // 0..5
  technology: number;
  communication: number;
  driving: number;
  lifestyle: number;
  pointsAvailable: number;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  rewardMoney: number;
  rewardXp: number;
  icon: string;
}

export type QualityPreset = 'low' | 'medium' | 'high';

export interface GameSettings {
  // Graphics
  qualityPreset: QualityPreset;
  shadowQuality: 'off' | 'medium' | 'high';
  resolutionScale: number; // 0.75..1.5
  antialiasing: boolean;
  showFps: boolean;
  // Audio
  masterVolume: number; // 0..1
  musicVolume: number;
  sfxVolume: number;
  environmentVolume: number;
  // Controls
  horizontalSensitivity: number;
  verticalSensitivity: number;
  invertY: boolean;
  showControlHints: boolean;
  // Gameplay
  cameraMode: CameraMode;
  cameraDistance: number;
  subtitlesEnabled: boolean;
  tutorialsEnabled: boolean;
  hudVisible: boolean;
}

export interface NotificationEntry {
  id: string;
  title: string;
  body: string;
  kind: 'info' | 'success' | 'reward' | 'warning' | 'event';
  timestamp: number;
}

export type SmartphoneApp =
  | 'home'
  | 'map'
  | 'contacts'
  | 'messages'
  | 'bank'
  | 'career'
  | 'quests'
  | 'inventory'
  | 'garage'
  | 'settings';

export type ActiveModalV2 =
  | 'npc_dialog'
  | 'building_interact'
  | 'settings'
  | 'smartphone'
  | 'inventory'
  | 'quests'
  | 'world_map'
  | 'shop'
  | 'garage'
  | 'dealership'
  | 'property'
  | 'interior'
  | 'progression'
  | 'save_load'
  | 'achievements'
  | 'credits'
  | 'activities'
  | 'criminal'
  | 'factions'
  | 'location_service'
  | null;
