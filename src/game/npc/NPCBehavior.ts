import type { NPCDefinition } from '../../data/npcData';

export interface NPCRuntimeState {
  id: string;
  x: number;
  z: number;
  yaw: number;
  waypointIndex: number;
  waitTimer: number;
  isMoving: boolean;
}

export function createInitialNPCState(npc: NPCDefinition): NPCRuntimeState {
  const [sx, sz] = npc.waypoints[0];
  return {
    id: npc.id,
    x: sx,
    z: sz,
    yaw: 0,
    waypointIndex: 0,
    waitTimer: npc.waitSeconds * 0.4,
    isMoving: false,
  };
}

/**
 * Deterministic waypoint patrol and idle stepper for NPC characters.
 */
export function stepNPCBehavior(
  state: NPCRuntimeState,
  npc: NPCDefinition,
  deltaSeconds: number,
): void {
  if (npc.waypoints.length <= 1 || npc.speed <= 0) {
    state.isMoving = false;
    return;
  }

  const dt = Math.min(deltaSeconds, 0.05);
  if (state.waitTimer > 0) {
    state.waitTimer -= dt;
    state.isMoving = false;
    return;
  }

  const nextIdx = (state.waypointIndex + 1) % npc.waypoints.length;
  const [tx, tz] = npc.waypoints[nextIdx];
  const dx = tx - state.x;
  const dz = tz - state.z;
  const dist = Math.hypot(dx, dz);

  if (dist < 0.2) {
    state.x = tx;
    state.z = tz;
    state.waypointIndex = nextIdx;
    state.waitTimer = npc.waitSeconds;
    state.isMoving = false;
    return;
  }

  const step = Math.min(dist, npc.speed * dt);
  state.x += (dx / dist) * step;
  state.z += (dz / dist) * step;
  state.isMoving = true;

  const targetYaw = Math.atan2(dx, dz);
  let diff = targetYaw - state.yaw;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  state.yaw += diff * Math.min(1, dt * 6);
}
