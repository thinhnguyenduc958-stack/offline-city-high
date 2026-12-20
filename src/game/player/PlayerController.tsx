import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PLAYER_PHYSICS } from '../../data/playerData';
import { SHOWROOM_INTERIOR_ORIGIN, VEHICLES_CATALOG } from '../data/worldCatalogData';
import { audioSystem } from '../systems/AudioSystem';
import { computeGameplayModifiers } from '../systems/ProgressionSystem';
import { stepVehiclePhysics } from '../systems/VehicleSystem';
import {
  npcRuntimeMap,
  playerRuntime,
  useGameStore,
  vehicleRuntime,
} from '../../store/gameStore';
import {
  findNearestInteractable,
  findNearestSandboxInteractable,
  findNearestShowroomInteractable,
} from '../world/InteractionSystem';
import {
  getGroundHeightAt,
  resolvePlayerCollisions,
  resolveShowroomCollisions,
} from '../world/WorldCollision';

interface KeyMap {
  w: boolean;
  a: boolean;
  s: boolean;
  d: boolean;
  shift: boolean;
  space: boolean;
}

const ZERO_KEYS: KeyMap = { w: false, a: false, s: false, d: false, shift: false, space: false };

function normalizeAngleDiff(target: number, current: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export function PlayerController({ isSoftwareGl }: { isSoftwareGl: boolean }) {
  const { invalidate } = useThree();
  const keysRef = useRef<KeyMap>({ ...ZERO_KEYS });
  const jumpBufferRef = useRef(0);
  const coyoteRef = useRef(0);
  const lastUiSyncRef = useRef(0);
  const lastNeedsRef = useRef(0);
  const lastStepSfxRef = useRef(0);

  useEffect(() => {
    const clearKeys = () => {
      keysRef.current = { ...ZERO_KEYS };
      jumpBufferRef.current = 0;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      audioSystem.unlock();
      const state = useGameStore.getState();

      if (e.code === 'KeyF' && !e.repeat) {
        if (state.gamePhase === 'playing' && state.viewMode === 'play' && !state.activeModal) {
          state.toggleDriving();
          invalidate();
        }
        return;
      }

      if (e.code === 'KeyE' && !e.repeat) {
        if (state.gamePhase === 'playing' && state.viewMode === 'play' && !state.isDriving) {
          if (
            state.activeModal === 'npc_dialog' &&
            state.modalTarget?.npcId === 'npc-receptionist' &&
            !state.quest.rewardClaimed
          ) {
            state.completeReceptionistTalkAndReward();
          } else if (!state.activeModal) {
            state.interactWithCurrent();
          }
          invalidate();
        }
        return;
      }

      if (state.gamePhase !== 'playing' || state.viewMode !== 'play' || state.activeModal) {
        return;
      }

      const k = keysRef.current;
      let matched = true;
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          k.w = true;
          break;
        case 'KeyS':
        case 'ArrowDown':
          k.s = true;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          k.a = true;
          break;
        case 'KeyD':
        case 'ArrowRight':
          k.d = true;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          k.shift = true;
          break;
        case 'Space':
          k.space = true;
          jumpBufferRef.current = 0.14;
          e.preventDefault();
          break;
        default:
          matched = false;
      }
      if (matched) invalidate();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = keysRef.current;
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          k.w = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          k.s = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          k.a = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          k.d = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          k.shift = false;
          break;
        case 'Space':
          k.space = false;
          break;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) clearKeys();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [invalidate]);

  useFrame((clockState, rawDelta) => {
    const state = useGameStore.getState();
    if (state.gamePhase !== 'playing' || state.viewMode !== 'play' || state.activeModal) {
      audioSystem.setEngineRunning(false);
      return;
    }

    const dt = Math.min(rawDelta, 0.05);
    const k = keysRef.current;
    const mods = computeGameplayModifiers(state.skills, state.equipped);
    const now = clockState.clock.getElapsedTime();

    // ==================== VEHICLE DRIVING MODE ====================
    if (state.isDriving && state.activeVehicleId) {
      const spec = VEHICLES_CATALOG.find((v) => v.id === state.activeVehicleId);
      if (spec) {
        const throttle = (k.w ? 1 : 0) - (k.s ? 1 : 0);
        const steer = (k.d ? 1 : 0) - (k.a ? 1 : 0);
        const prevX = vehicleRuntime.x;
        const prevZ = vehicleRuntime.z;

        stepVehiclePhysics(
          vehicleRuntime,
          spec,
          { throttle, steer, brake: k.space },
          dt,
          mods.vehicleSpeedMultiplier,
          mods.fuelEfficiencyMultiplier,
        );

        const stepDist = Math.hypot(vehicleRuntime.x - prevX, vehicleRuntime.z - prevZ);
        playerRuntime.x = vehicleRuntime.x;
        playerRuntime.z = vehicleRuntime.z;
        playerRuntime.y = getGroundHeightAt(vehicleRuntime.x, vehicleRuntime.z);
        playerRuntime.yaw = vehicleRuntime.yaw;
        playerRuntime.distanceTraveled += stepDist;
        playerRuntime.speed = Math.abs(vehicleRuntime.speed);
        playerRuntime.animState = 'drive';
        playerRuntime.cameraYaw = vehicleRuntime.yaw;

        audioSystem.setEngineRunning(true, Math.abs(vehicleRuntime.speed) / spec.maxSpeed);

        if (now - lastUiSyncRef.current >= 0.14) {
          lastUiSyncRef.current = now;
          state.syncVehicleHud(vehicleRuntime.speed, vehicleRuntime.fuel, vehicleRuntime.condition);
          state.updateFromMovement(playerRuntime.x, playerRuntime.z, playerRuntime.distanceTraveled);
        }

        if (isSoftwareGl && (Math.abs(throttle) > 0 || Math.abs(vehicleRuntime.speed) > 0.15)) {
          invalidate();
        }
      }
      return;
    }

    // ==================== ON-FOOT MODE ====================
    audioSystem.setEngineRunning(false);
    const forwardInput = (k.w ? 1 : 0) - (k.s ? 1 : 0);
    const strafeInput = (k.d ? 1 : 0) - (k.a ? 1 : 0);
    const hasMoveInput = forwardInput !== 0 || strafeInput !== 0;

    const sinY = Math.sin(playerRuntime.cameraYaw);
    const cosY = Math.cos(playerRuntime.cameraYaw);
    let wishX = -sinY * forwardInput + cosY * strafeInput;
    let wishZ = -cosY * forwardInput - sinY * strafeInput;
    const wishLen = Math.hypot(wishX, wishZ);
    if (wishLen > 1e-4) {
      wishX /= wishLen;
      wishZ /= wishLen;
    }

    const sprinting = k.shift && hasMoveInput && state.playerStats.energy > 16;
    const targetSpeed = hasMoveInput
      ? (sprinting ? PLAYER_PHYSICS.sprintSpeed : PLAYER_PHYSICS.walkSpeed) + mods.sprintBonus
      : 0;

    const accel = hasMoveInput ? PLAYER_PHYSICS.acceleration : PLAYER_PHYSICS.deceleration;
    const blend = Math.min(1, accel * dt);

    playerRuntime.vx += (wishX * targetSpeed - playerRuntime.vx) * blend;
    playerRuntime.vz += (wishZ * targetSpeed - playerRuntime.vz) * blend;
    if (Math.abs(playerRuntime.vx) < 0.02) playerRuntime.vx = 0;
    if (Math.abs(playerRuntime.vz) < 0.02) playerRuntime.vz = 0;

    const prevX = playerRuntime.x;
    const prevZ = playerRuntime.z;
    const resolved = state.inShowroomInterior
      ? resolveShowroomCollisions(prevX + playerRuntime.vx * dt, prevZ + playerRuntime.vz * dt, PLAYER_PHYSICS.radius)
      : resolvePlayerCollisions(
          prevX + playerRuntime.vx * dt,
          prevZ + playerRuntime.vz * dt,
          PLAYER_PHYSICS.radius,
          undefined,
          PLAYER_PHYSICS.worldBound,
        );
    playerRuntime.x = resolved.x;
    playerRuntime.z = resolved.z;

    const stepDist = Math.hypot(playerRuntime.x - prevX, playerRuntime.z - prevZ);
    if (stepDist > 0.0005) playerRuntime.distanceTraveled += stepDist;

    playerRuntime.speed = Math.hypot(playerRuntime.vx, playerRuntime.vz);
    playerRuntime.isSprinting = sprinting;

    if (playerRuntime.speed > 0.25) {
      const targetYaw = Math.atan2(-playerRuntime.vx, -playerRuntime.vz);
      const diff = normalizeAngleDiff(targetYaw, playerRuntime.yaw);
      playerRuntime.yaw += diff * Math.min(1, dt * 12);
    } else if (state.cameraMode === 'first') {
      playerRuntime.yaw = playerRuntime.cameraYaw;
    }

    // Jump & gravity
    if (jumpBufferRef.current > 0) jumpBufferRef.current -= dt;
    if (playerRuntime.isGrounded) coyoteRef.current = 0.1;
    else coyoteRef.current = Math.max(0, coyoteRef.current - dt);

    if (jumpBufferRef.current > 0 && coyoteRef.current > 0) {
      playerRuntime.vy = PLAYER_PHYSICS.jumpVelocity;
      playerRuntime.isGrounded = false;
      jumpBufferRef.current = 0;
      coyoteRef.current = 0;
      audioSystem.playJump();
    }

    const groundY = state.inShowroomInterior
      ? SHOWROOM_INTERIOR_ORIGIN[1]
      : getGroundHeightAt(playerRuntime.x, playerRuntime.z);
    if (!playerRuntime.isGrounded || playerRuntime.y > groundY + 0.02) {
      const wasAirborne = !playerRuntime.isGrounded;
      playerRuntime.vy -= PLAYER_PHYSICS.gravity * dt;
      playerRuntime.y += playerRuntime.vy * dt;
      if (playerRuntime.y <= groundY) {
        playerRuntime.y = groundY;
        if (wasAirborne && playerRuntime.vy < -3.5) {
          playerRuntime.landingTimer = 0.18;
          audioSystem.playLand();
        }
        playerRuntime.vy = 0;
        playerRuntime.isGrounded = true;
      }
    } else {
      playerRuntime.y += (groundY - playerRuntime.y) * Math.min(1, dt * 18);
      if (Math.abs(playerRuntime.y - groundY) < 0.01) playerRuntime.y = groundY;
    }

    if (playerRuntime.landingTimer > 0) {
      playerRuntime.landingTimer = Math.max(0, playerRuntime.landingTimer - dt);
    }

    if (!playerRuntime.isGrounded) {
      playerRuntime.animState = 'jump';
    } else if (playerRuntime.landingTimer > 0) {
      playerRuntime.animState = 'land';
    } else if (playerRuntime.speed > 7.2) {
      playerRuntime.animState = 'run';
    } else if (playerRuntime.speed > 0.35) {
      playerRuntime.animState = 'walk';
    } else {
      playerRuntime.animState = 'idle';
    }

    // Subtle procedural footsteps
    if (playerRuntime.isGrounded && playerRuntime.speed > 1.2) {
      const interval = playerRuntime.isSprinting ? 0.28 : 0.44;
      if (now - lastStepSfxRef.current >= interval) {
        lastStepSfxRef.current = now;
        audioSystem.playFootstep(playerRuntime.isSprinting);
      }
    }

    if (now - lastUiSyncRef.current >= 0.12) {
      lastUiSyncRef.current = now;
      if (!state.inShowroomInterior) {
        state.updateFromMovement(playerRuntime.x, playerRuntime.z, playerRuntime.distanceTraveled);
      }
      let nearest = state.inShowroomInterior
        ? findNearestShowroomInteractable(playerRuntime.x, playerRuntime.z)
        : findNearestInteractable(playerRuntime.x, playerRuntime.z, npcRuntimeMap);
      if (!state.inShowroomInterior) {
        const sandboxNearest = findNearestSandboxInteractable(
          playerRuntime.x,
          playerRuntime.z,
          state.trafficVehicles,
          state.collectiblesFound,
        );
        if (sandboxNearest) {
          if (!nearest) {
            nearest = sandboxNearest;
          } else {
            const dBase = Math.hypot(playerRuntime.x - nearest.x, playerRuntime.z - nearest.z);
            const dSandbox = Math.hypot(playerRuntime.x - sandboxNearest.x, playerRuntime.z - sandboxNearest.z);
            if (sandboxNearest.kind === 'collectible' || dSandbox < dBase - 0.35) {
              nearest = sandboxNearest;
            }
          }
        }
      }
      state.setActivePrompt(nearest);
    }

    if (now - lastNeedsRef.current >= 1.0) {
      const elapsed = now - lastNeedsRef.current;
      lastNeedsRef.current = now;
      state.drainNeeds(elapsed, playerRuntime.isSprinting, playerRuntime.speed > 0.3);
    }

    if (
      isSoftwareGl &&
      (hasMoveInput ||
        playerRuntime.speed > 0.08 ||
        !playerRuntime.isGrounded ||
        playerRuntime.landingTimer > 0)
    ) {
      invalidate();
    }
  });

  return null;
}
