import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { playerRuntime, useGameStore, vehicleRuntime } from '../../store/gameStore';
import { pullCameraOutOfBuildings } from '../world/WorldCollision';

const _target = new THREE.Vector3();
const _desired = new THREE.Vector3();
const _smoothPos = new THREE.Vector3();

const MIN_PITCH = -0.06;
const MAX_PITCH = 1.05;
const MIN_DIST = 4.5;
const MAX_DIST = 20.0;

export function ThirdPersonCamera({ isSoftwareGl }: { isSoftwareGl: boolean }) {
  const { camera, gl, invalidate } = useThree();
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const initializedRef = useRef(false);
  const lastResetVersionRef = useRef(-1);

  const cameraMode = useGameStore((s) => s.cameraMode);
  const cameraResetVersion = useGameStore((s) => s.cameraResetVersion);
  const isDriving = useGameStore((s) => s.isDriving);
  const settingsDistance = useGameStore((s) => s.settings.cameraDistance);

  useEffect(() => {
    playerRuntime.cameraDistance = settingsDistance;
  }, [settingsDistance]);

  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      const state = useGameStore.getState();
      if (state.gamePhase !== 'playing' || state.viewMode !== 'play' || state.activeModal) return;
      if (e.button === 0 || e.button === 2) {
        isDraggingRef.current = true;
        lastPointerRef.current = { x: e.clientX, y: e.clientY };
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const state = useGameStore.getState();
      if (state.gamePhase !== 'playing' || state.viewMode !== 'play' || state.activeModal) {
        isDraggingRef.current = false;
        return;
      }
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      const hSens = 0.0052 * state.horizontalSensitivity;
      const vSens = 0.0042 * state.verticalSensitivity * (state.settings.invertY ? -1 : 1);

      playerRuntime.cameraYaw -= dx * hSens;
      playerRuntime.cameraPitch = THREE.MathUtils.clamp(
        playerRuntime.cameraPitch + dy * vSens,
        state.cameraMode === 'first' ? -0.65 : MIN_PITCH,
        state.cameraMode === 'first' ? 0.75 : MAX_PITCH,
      );
      invalidate();
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    const onWheel = (e: WheelEvent) => {
      const state = useGameStore.getState();
      if (state.gamePhase !== 'playing' || state.viewMode !== 'play' || state.activeModal) return;
      e.preventDefault();
      playerRuntime.cameraDistance = THREE.MathUtils.clamp(
        playerRuntime.cameraDistance + e.deltaY * 0.008,
        MIN_DIST,
        MAX_DIST,
      );
      invalidate();
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('blur', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('blur', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl, invalidate]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const px = isDriving ? vehicleRuntime.x : playerRuntime.x;
    const py = isDriving ? vehicleRuntime.y : playerRuntime.y;
    const pz = isDriving ? vehicleRuntime.z : playerRuntime.z;

    const resetTriggered = cameraResetVersion !== lastResetVersionRef.current;
    if (resetTriggered) lastResetVersionRef.current = cameraResetVersion;

    if (cameraMode === 'first' && !isDriving) {
      const eyeY = py + 1.56;
      camera.position.set(px, eyeY, pz);
      const lookDist = 10;
      const cosP = Math.cos(playerRuntime.cameraPitch);
      const sinP = Math.sin(playerRuntime.cameraPitch);
      camera.lookAt(
        px - Math.sin(playerRuntime.cameraYaw) * cosP * lookDist,
        eyeY - sinP * lookDist,
        pz - Math.cos(playerRuntime.cameraYaw) * cosP * lookDist,
      );
      initializedRef.current = true;
      return;
    }

    const anchorY = py + (isDriving ? 1.35 : 1.56);
    _target.set(px, anchorY, pz);

    const dist = isDriving ? Math.max(9.5, playerRuntime.cameraDistance + 2.2) : playerRuntime.cameraDistance;
    const pitch = isDriving ? Math.max(0.2, playerRuntime.cameraPitch) : playerRuntime.cameraPitch;
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    const rawCamX = px + Math.sin(playerRuntime.cameraYaw) * cosP * dist;
    const rawCamY = anchorY + sinP * dist + (isDriving ? 1.2 : 0.34);
    const rawCamZ = pz + Math.cos(playerRuntime.cameraYaw) * cosP * dist;

    const [safeX, safeY, safeZ] = pullCameraOutOfBuildings(px, anchorY, pz, rawCamX, rawCamY, rawCamZ);
    _desired.set(safeX, safeY, safeZ);

    if (!initializedRef.current || isSoftwareGl || resetTriggered) {
      camera.position.copy(_desired);
      camera.lookAt(_target);
      _smoothPos.copy(_desired);
      initializedRef.current = true;
    } else {
      const followK = 1 - Math.exp(-11 * dt);
      _smoothPos.lerp(_desired, followK);
      camera.position.copy(_smoothPos);
      camera.lookAt(_target);
    }
  });

  return null;
}

/**
 * Close-up sunny plaza portrait camera for the Character Creator phase.
 * Uses the real in-world character mesh (zero extra WebGL context!).
 */
export function CharacterPreviewCamera({ isSoftwareGl }: { isSoftwareGl: boolean }) {
  const { camera, invalidate } = useThree();
  const angleRef = useRef(0.18);

  useEffect(() => {
    const px = playerRuntime.x;
    const py = playerRuntime.y;
    const pz = playerRuntime.z;
    camera.position.set(px + 1.0, py + 1.45, pz + 3.1);
    camera.lookAt(px + 0.55, py + 1.02, pz);
    invalidate();
  }, [camera, invalidate]);

  useFrame((_, rawDelta) => {
    if (isSoftwareGl) return;
    angleRef.current += Math.min(rawDelta, 0.05) * 0.25;
    const px = playerRuntime.x;
    const py = playerRuntime.y;
    const pz = playerRuntime.z;
    const r = 3.15;
    camera.position.set(
      px + 0.35 + Math.sin(angleRef.current) * 0.9,
      py + 1.42,
      pz + Math.cos(angleRef.current * 0.4) * r,
    );
    camera.lookAt(px + 0.55, py + 1.02, pz);
  });

  return null;
}
