import type { VehicleCategory } from '../types/gameTypes';
import type {
  ActiveActivityState,
  PoliceUnitState,
  TrafficVehicleState,
  WantedLevel,
  WantedState,
} from '../types/sandboxTypes';
import { resolvePlayerCollisions } from '../world/WorldCollision';

export function getTheftDuration(category: VehicleCategory): number {
  switch (category) {
    case 'ev':
      return 1.3;
    case 'sedan':
      return 1.8;
    case 'suv':
      return 2.1;
    case 'sport':
      return 2.4;
    case 'luxury':
      return 2.8;
    default:
      return 1.9;
  }
}

export function canStealVehicle(vehicle: TrafficVehicleState): {
  allowed: boolean;
  reason?: string;
} {
  if (vehicle.isPolice) {
    return { allowed: false, reason: 'Xe công vụ Cảnh Sát đã khóa an ninh!' };
  }
  if (vehicle.isProtected) {
    return { allowed: false, reason: vehicle.protectedReason || 'Xe được bảo vệ, không thể chiếm đoạt!' };
  }
  return { allowed: true };
}

export function computeWantedLevelFromHeat(heat: number): WantedLevel {
  const clamped = Math.max(0, Math.min(500, heat));
  if (clamped >= 400) return 5;
  if (clamped >= 300) return 4;
  if (clamped >= 200) return 3;
  if (clamped >= 110) return 2;
  if (clamped >= 40) return 1;
  return 0;
}

export function createInitialWantedState(): WantedState {
  return {
    level: 0,
    heat: 0,
    lastKnownX: null,
    lastKnownZ: null,
    searchTimer: 0,
    isSpotted: false,
    arrestProgress: 0,
    offensesCount: 0,
    timesArrested: 0,
    totalFinesPaid: 0,
    lastReason: '',
  };
}

export function addWantedHeat(
  wanted: WantedState,
  delta: number,
  reason: string,
  x: number,
  z: number,
): WantedState {
  const nextHeat = Math.max(0, Math.min(500, wanted.heat + delta));
  const nextLevel = computeWantedLevelFromHeat(nextHeat);
  return {
    ...wanted,
    heat: nextHeat,
    level: nextLevel,
    lastKnownX: x,
    lastKnownZ: z,
    searchTimer: nextLevel > 0 ? Math.max(wanted.searchTimer, 14 + nextLevel * 4) : 0,
    isSpotted: nextLevel > 0,
    offensesCount: delta > 0 ? wanted.offensesCount + 1 : wanted.offensesCount,
    lastReason: reason,
  };
}

export function stepWantedSystem(
  wanted: WantedState,
  playerX: number,
  playerZ: number,
  spottedByPolice: boolean,
  dt: number,
): WantedState {
  if (wanted.level === 0 && wanted.heat <= 0) {
    return wanted.isSpotted || wanted.arrestProgress > 0
      ? { ...wanted, isSpotted: false, arrestProgress: 0 }
      : wanted;
  }

  let { heat, lastKnownX, lastKnownZ, searchTimer } = wanted;
  if (spottedByPolice) {
    lastKnownX = playerX;
    lastKnownZ = playerZ;
    searchTimer = 14 + wanted.level * 4;
  } else {
    searchTimer = Math.max(0, searchTimer - dt);
    if (searchTimer <= 0) {
      // Smooth cooldown when player stays hidden outside police LOS
      heat = Math.max(0, heat - (26 + wanted.level * 4) * dt);
    } else {
      heat = Math.max(0, heat - 5 * dt);
    }
  }

  const level = computeWantedLevelFromHeat(heat);
  return {
    ...wanted,
    heat,
    level,
    lastKnownX: level === 0 ? null : lastKnownX,
    lastKnownZ: level === 0 ? null : lastKnownZ,
    searchTimer: level === 0 ? 0 : searchTimer,
    isSpotted: level > 0 && spottedByPolice,
  };
}

export function calculateJailFine(wantedLevel: WantedLevel, hadStolenCar: boolean): number {
  const base = Math.max(1, wantedLevel) * 180;
  return base + (hadStolenCar ? 220 : 0);
}

export function computeFactionLevel(points: number): {
  level: number;
  progressPct: number;
  nextThreshold: number;
} {
  const p = Math.max(0, Math.min(500, points));
  const level = Math.min(5, Math.floor(p / 100) + 1);
  const floor = (level - 1) * 100;
  const nextThreshold = level === 5 ? 500 : level * 100;
  const progressPct = level === 5 ? 100 : Math.round(((p - floor) / 100) * 100);
  return { level, progressPct, nextThreshold };
}

/**
 * Pure police AI step: patrol -> investigate -> pursue -> search -> return.
 * Police NEVER teleport and only update lastKnown position when inside detection range.
 */
export function stepPoliceUnitAI(
  unit: PoliceUnitState,
  playerX: number,
  playerZ: number,
  wanted: WantedState,
  dt: number,
): { unit: PoliceUnitState; seesPlayer: boolean } {
  const isCar = unit.kind === 'car';
  const detectRange = isCar ? 22 + wanted.level * 3.5 : 14 + wanted.level * 2;
  const distToPlayer = Math.hypot(playerX - unit.x, playerZ - unit.z);
  const seesPlayer = wanted.level > 0 && distToPlayer <= detectRange;

  let nextState = unit.aiState;
  let targetX = unit.targetX;
  let targetZ = unit.targetZ;
  let patrolIdx = unit.patrolIdx;
  let searchAngle = unit.searchAngle;

  if (wanted.level === 0) {
    nextState = unit.aiState === 'patrol' ? 'patrol' : 'return';
  } else if (seesPlayer) {
    nextState = 'pursue';
    targetX = playerX;
    targetZ = playerZ;
  } else if (wanted.lastKnownX !== null && wanted.lastKnownZ !== null) {
    const distToLast = Math.hypot(wanted.lastKnownX - unit.x, wanted.lastKnownZ - unit.z);
    if (distToLast > 5.5) {
      nextState = wanted.level >= 2 ? 'investigate' : 'search';
      targetX = wanted.lastKnownX;
      targetZ = wanted.lastKnownZ;
    } else {
      nextState = 'search';
      searchAngle += dt * 1.1;
      targetX = wanted.lastKnownX + Math.cos(searchAngle) * 8;
      targetZ = wanted.lastKnownZ + Math.sin(searchAngle) * 8;
    }
  } else {
    nextState = 'patrol';
  }

  if (nextState === 'patrol' || nextState === 'return') {
    const wp = unit.patrolRoute[patrolIdx % unit.patrolRoute.length];
    targetX = wp[0];
    targetZ = wp[1];
    if (Math.hypot(targetX - unit.x, targetZ - unit.z) < 2.2) {
      patrolIdx = (patrolIdx + 1) % unit.patrolRoute.length;
      if (nextState === 'return') nextState = 'patrol';
    }
  }

  const maxSpeed = isCar
    ? nextState === 'pursue'
      ? 8.5 + wanted.level * 1.6
      : nextState === 'investigate'
        ? 7.2
        : 5.2
    : nextState === 'pursue'
      ? 4.6
      : 2.1;

  const dx = targetX - unit.x;
  const dz = targetZ - unit.z;
  const dist = Math.hypot(dx, dz);

  let x = unit.x;
  let z = unit.z;
  let yaw = unit.yaw;
  let speed = 0;

  if (dist > 0.35) {
    const dirX = dx / dist;
    const dirZ = dz / dist;
    const desiredYaw = Math.atan2(-dirX, -dirZ);
    // Smooth yaw turn
    let diff = desiredYaw - yaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    yaw += diff * Math.min(1, dt * (isCar ? 4.5 : 7.0));

    speed = Math.min(maxSpeed, dist * 2.5);
    const resolved = resolvePlayerCollisions(
      x + dirX * speed * dt,
      z + dirZ * speed * dt,
      isCar ? 1.15 : 0.45,
      undefined,
      60,
    );
    x = resolved.x;
    z = resolved.z;
  }

  return {
    unit: {
      ...unit,
      x,
      z,
      yaw,
      speed,
      aiState: nextState,
      patrolIdx,
      targetX,
      targetZ,
      searchAngle,
    },
    seesPlayer,
  };
}

/**
 * Computes arrest build-up when player stays near active police units while wanted.
 */
export function stepArrestMeter(
  wanted: WantedState,
  policeUnits: PoliceUnitState[],
  playerX: number,
  playerZ: number,
  playerSpeed: number,
  dt: number,
): { arrestProgress: number; busted: boolean } {
  if (wanted.level === 0) return { arrestProgress: 0, busted: false };
  const activeClose = policeUnits.some(
    (p) => p.active && Math.hypot(p.x - playerX, p.z - playerZ) < (p.kind === 'car' ? 5.2 : 3.6),
  );
  if (activeClose && playerSpeed < 4.5) {
    const next = Math.min(1, wanted.arrestProgress + dt * (0.48 + wanted.level * 0.05));
    return { arrestProgress: next, busted: next >= 1 };
  }
  return { arrestProgress: Math.max(0, wanted.arrestProgress - dt * 0.35), busted: false };
}

/**
 * Advances street race AI opponents and returns updated activity snapshot + rank.
 */
export function stepRaceOpponents(
  activity: ActiveActivityState,
  checkpoints: Array<[number, number]>,
  playerX: number,
  playerZ: number,
  dt: number,
): ActiveActivityState {
  if (activity.kind !== 'race' || !activity.opponents || activity.stage !== 'active') {
    return activity;
  }

  const nextOpps = activity.opponents.map((opp) => {
    if (opp.finished) return opp;
    const target = checkpoints[opp.cpIdx];
    const dx = target[0] - opp.x;
    const dz = target[1] - opp.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 4.2) {
      if (opp.cpIdx + 1 >= checkpoints.length) {
        return { ...opp, finished: true, cpIdx: checkpoints.length };
      }
      return { ...opp, cpIdx: opp.cpIdx + 1 };
    }
    const dirX = dx / dist;
    const dirZ = dz / dist;
    const yaw = Math.atan2(-dirX, -dirZ);
    return {
      ...opp,
      x: opp.x + dirX * opp.speed * dt,
      z: opp.z + dirZ * opp.speed * dt,
      yaw,
    };
  });

  // Compute rank (1 = leading)
  const playerTarget = checkpoints[Math.min(activity.checkpointIdx, checkpoints.length - 1)];
  const playerScore =
    activity.checkpointIdx * 1000 - Math.hypot(playerX - playerTarget[0], playerZ - playerTarget[1]);
  let rank = 1;
  for (const opp of nextOpps) {
    const t = checkpoints[Math.min(opp.cpIdx, checkpoints.length - 1)];
    const s = opp.finished ? 999999 : opp.cpIdx * 1000 - Math.hypot(opp.x - t[0], opp.z - t[1]);
    if (s > playerScore) rank += 1;
  }

  return {
    ...activity,
    opponents: nextOpps,
    raceRank: rank,
  };
}
