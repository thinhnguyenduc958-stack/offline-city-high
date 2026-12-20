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
} from '../game/data/sandboxData';
import {
  addWantedHeat,
  calculateJailFine,
  canStealVehicle,
  computeFactionLevel,
  createInitialWantedState,
  getTheftDuration,
  stepArrestMeter,
  stepPoliceUnitAI,
  stepRaceOpponents,
  stepWantedSystem,
} from '../game/systems/SandboxSystem';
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

export interface SandboxRuntimeState {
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
}

export function createInitialFactions(): FactionReputationState {
  return {
    civilian: 30,
    corporate: 25,
    racing: 0,
    underworld: 0,
    police_attention: 0,
  };
}

export function createInitialCriminalProgress(): Record<string, CriminalMissionProgress> {
  const map: Record<string, CriminalMissionProgress> = {};
  for (const m of CRIMINAL_MISSIONS) {
    map[m.id] = {
      missionId: m.id,
      status: 'available',
      stageIdx: 0,
      completions: 0,
      cooldownUntilMs: 0,
    };
  }
  return map;
}

export function createInitialSandboxState(): SandboxRuntimeState {
  return {
    trafficVehicles: INITIAL_TRAFFIC_VEHICLES.map((v) => ({ ...v })),
    policeUnits: INITIAL_POLICE_UNITS.map((p) => ({
      ...p,
      patrolRoute: p.patrolRoute.map((wp) => [wp[0], wp[1]] as [number, number]),
    })),
    wanted: createInitialWantedState(),
    activeTheft: null,
    arrestOverlay: null,
    stolenRecords: [],
    activeActivity: null,
    completedActivities: [],
    collectiblesFound: [],
    criminalMissions: createInitialCriminalProgress(),
    factions: createInitialFactions(),
    activeLocationId: null,
  };
}

export {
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
  createInitialWantedState,
  getTheftDuration,
  stepArrestMeter,
  stepPoliceUnitAI,
  stepRaceOpponents,
  stepWantedSystem,
};
