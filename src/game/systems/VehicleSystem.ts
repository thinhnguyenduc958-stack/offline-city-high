import type { VehicleDefinition } from '../types/gameTypes';
import { resolvePlayerCollisions } from '../world/WorldCollision';

export interface VehiclePhysicsState {
  x: number;
  y: number;
  z: number;
  yaw: number;
  speed: number;
  steerAngle: number;
  fuel: number;
  condition: number;
}

export interface VehicleControlInput {
  throttle: number; // -1..1
  steer: number;    // -1 left .. +1 right
  brake: boolean;
}

/**
 * Arcade-realistic frame-rate-independent driving physics step.
 * Vehicle front faces -Z at yaw === 0 (matching player orientation).
 */
export function stepVehiclePhysics(
  state: VehiclePhysicsState,
  spec: VehicleDefinition,
  input: VehicleControlInput,
  deltaSeconds: number,
  speedBonusMultiplier = 1,
  fuelEfficiencyMultiplier = 1,
): { hitWall: boolean; speedDeltaDamage: number } {
  const dt = Math.min(deltaSeconds, 0.05);
  const maxFwd = spec.maxSpeed * speedBonusMultiplier;
  const maxRev = -maxFwd * 0.42;

  const hasFuel = state.fuel > 0.05;
  const effectiveThrottle = hasFuel ? input.throttle : 0;

  if (input.brake) {
    const brakeForce = 24 * dt;
    if (Math.abs(state.speed) <= brakeForce) {
      state.speed = 0;
    } else {
      state.speed -= Math.sign(state.speed) * brakeForce;
    }
  } else if (Math.abs(effectiveThrottle) > 0.01) {
    state.speed += effectiveThrottle * spec.acceleration * dt;
  } else {
    // Natural rolling drag
    const drag = 7.2 * dt;
    if (Math.abs(state.speed) <= drag) {
      state.speed = 0;
    } else {
      state.speed -= Math.sign(state.speed) * drag;
    }
  }

  state.speed = Math.max(maxRev, Math.min(maxFwd, state.speed));
  state.steerAngle += (input.steer * 0.55 - state.steerAngle) * Math.min(1, dt * 10);

  // Turning rate proportional to speed (reverse flips steering direction)
  const speedFactor = Math.min(1, Math.abs(state.speed) / 4.5);
  if (speedFactor > 0.04) {
    const dirSign = state.speed >= 0 ? 1 : -1;
    state.yaw -= input.steer * spec.handling * speedFactor * dirSign * dt;
  }

  const prevSpeed = Math.abs(state.speed);
  const moveX = -Math.sin(state.yaw) * state.speed * dt;
  const moveZ = -Math.cos(state.yaw) * state.speed * dt;

  const resolved = resolvePlayerCollisions(state.x + moveX, state.z + moveZ, 1.15, undefined, 60);
  state.x = resolved.x;
  state.z = resolved.z;

  let speedDeltaDamage = 0;
  if (resolved.hit && prevSpeed > 3.5) {
    speedDeltaDamage = Math.min(8, (prevSpeed - 3) * 0.42);
    state.condition = Math.max(10, Number((state.condition - speedDeltaDamage).toFixed(1)));
    state.speed *= -0.25;
  } else if (resolved.hit) {
    state.speed *= 0.4;
  }

  // Fuel consumption when accelerating
  if (Math.abs(effectiveThrottle) > 0.05 && Math.abs(state.speed) > 0.6) {
    const burn = (0.65 + (Math.abs(state.speed) / maxFwd) * 1.15) * fuelEfficiencyMultiplier * dt;
    state.fuel = Math.max(0, state.fuel - burn);
  }

  return { hitWall: resolved.hit, speedDeltaDamage };
}
