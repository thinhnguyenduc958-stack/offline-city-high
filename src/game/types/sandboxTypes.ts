import type { DistrictId } from '../../types/city';
import type { VehicleCategory } from './gameTypes';

export type WantedLevel = 0 | 1 | 2 | 3 | 4 | 5;

export interface WantedState {
  level: WantedLevel;
  heat: number; // 0..500
  lastKnownX: number | null;
  lastKnownZ: number | null;
  searchTimer: number; // seconds left while cops search last known area
  isSpotted: boolean;
  arrestProgress: number; // 0..1
  offensesCount: number;
  timesArrested: number;
  totalFinesPaid: number;
  lastReason: string;
}

export interface TrafficVehicleState {
  id: string;
  vehicleId: string; // references VEHICLES_CATALOG
  name: string;
  category: VehicleCategory;
  color: string;
  x: number;
  z: number;
  yaw: number;
  speed: number;
  ownerLabel: string;
  isStolen: boolean;
  isProtected: boolean;
  protectedReason?: string;
  isPolice?: boolean;
  patrolWaypoints?: Array<[number, number]>;
  patrolIdx?: number;
  reportedByNpc?: boolean;
}

export interface ActiveTheftState {
  trafficId: string;
  vehicleId: string;
  name: string;
  category: VehicleCategory;
  duration: number;
  elapsed: number;
  ownerLabel: string;
}

export type PoliceAIState = 'patrol' | 'investigate' | 'pursue' | 'search' | 'return';

export interface PoliceUnitState {
  id: string;
  kind: 'car' | 'foot';
  x: number;
  z: number;
  yaw: number;
  speed: number;
  aiState: PoliceAIState;
  patrolRoute: Array<[number, number]>;
  patrolIdx: number;
  targetX: number;
  targetZ: number;
  searchAngle: number;
  alertTimer: number;
  active: boolean;
}

export interface ArrestOverlayState {
  finePaid: number;
  wantedLevelCleared: WantedLevel;
  impoundedVehicleName: string | null;
  timestamp: number;
}

export interface StolenVehicleRecord {
  trafficId: string;
  vehicleId: string;
  name: string;
  stolenAt: string;
  status: 'active' | 'impounded' | 'cleared';
}

export type ActivityKind = 'race' | 'taxi' | 'delivery' | 'challenge';

export interface RaceDefinition {
  id: string;
  title: string;
  description: string;
  rewardMoney: number;
  rewardXp: number;
  repDelta: number;
  timeLimitSec: number;
  checkpoints: Array<[number, number]>;
  opponents: Array<{ name: string; color: string; category: VehicleCategory; speed: number }>;
}

export interface TaxiFareDefinition {
  id: string;
  passengerName: string;
  pickup: [number, number];
  dropoff: [number, number];
  pickupLabel: string;
  dropoffLabel: string;
  rewardMoney: number;
  rewardXp: number;
  timeLimitSec: number;
}

export interface DeliveryJobDefinition {
  id: string;
  title: string;
  parcelLabel: string;
  pickup: [number, number];
  dropoff: [number, number];
  dropoffLabel: string;
  rewardMoney: number;
  rewardXp: number;
  timeLimitSec: number;
}

export interface DrivingChallengeDefinition {
  id: string;
  title: string;
  kind: 'time_trial' | 'parking';
  description: string;
  checkpoints: Array<[number, number]>;
  timeLimitSec: number;
  rewardMoney: number;
  rewardXp: number;
}

export interface ActiveActivityState {
  kind: ActivityKind;
  defId: string;
  title: string;
  stage: 'countdown' | 'pickup' | 'active';
  countdownSec: number;
  elapsedSec: number;
  timeLimitSec: number;
  checkpointIdx: number;
  totalCheckpoints: number;
  targetX: number;
  targetZ: number;
  targetLabel: string;
  rewardMoney: number;
  rewardXp: number;
  raceRank?: number;
  opponents?: Array<{
    name: string;
    color: string;
    category: VehicleCategory;
    x: number;
    z: number;
    yaw: number;
    cpIdx: number;
    speed: number;
    finished: boolean;
  }>;
}

export interface CollectibleItem {
  id: string;
  label: string;
  districtId: DistrictId;
  x: number;
  z: number;
  rewardMoney: number;
  rewardXp: number;
}

export type CriminalMissionKind =
  | 'recover_car'
  | 'escape_pursuit'
  | 'data_retrieval'
  | 'cargo_run'
  | 'npc_extract'
  | 'underworld_chain';

export interface CriminalMissionStage {
  label: string;
  x: number;
  z: number;
  radius: number;
  type: 'reach' | 'escape_wanted' | 'drive_fast';
}

export interface CriminalMissionDef {
  id: string;
  kind: CriminalMissionKind;
  title: string;
  briefing: string;
  contactName: string;
  requiredUnderworldLevel: number;
  rewardMoney: number;
  rewardXp: number;
  underworldRep: number;
  heatAdded: number;
  cooldownSec: number;
  repeatable: boolean;
  stages: CriminalMissionStage[];
}

export interface CriminalMissionProgress {
  missionId: string;
  status: 'available' | 'active' | 'completed' | 'failed';
  stageIdx: number;
  completions: number;
  cooldownUntilMs: number;
}

export type FactionId =
  | 'civilian'
  | 'corporate'
  | 'racing'
  | 'underworld'
  | 'police_attention';

export type FactionReputationState = Record<FactionId, number>;

export interface FactionMeta {
  id: FactionId;
  label: string;
  description: string;
  color: string;
  perks: Array<{ level: number; label: string }>;
}

export type CityLocationKind =
  | 'police_station'
  | 'dealership'
  | 'repair_garage'
  | 'gas_station'
  | 'taxi_station'
  | 'race_hub'
  | 'restaurant'
  | 'gym'
  | 'nightclub'
  | 'shopping_mall'
  | 'cinema'
  | 'convenience_store';

export interface CityLocationDef {
  id: string;
  kind: CityLocationKind;
  name: string;
  shortLabel: string;
  districtId: DistrictId;
  x: number;
  z: number;
  color: string;
  description: string;
  services: Array<{
    id: string;
    label: string;
    cost: number;
    description: string;
  }>;
}
