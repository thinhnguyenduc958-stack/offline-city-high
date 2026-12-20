import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { INITIAL_ISOMETRIC_CAMERA } from '../../data/buildings';
import { useCityStore } from '../../store/cityStore';

interface CityCameraProps {
  isSoftwareGl: boolean;
}

const _goalPos = new THREE.Vector3();
const _goalTarget = new THREE.Vector3();
const _offset = new THREE.Vector3();

export function CityCamera({ isSoftwareGl }: CityCameraProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, invalidate } = useThree();

  const cameraGoal = useCityStore((s) => s.cameraGoal);
  const clearCameraGoal = useCityStore((s) => s.clearCameraGoal);
  const zoomRequest = useCityStore((s) => s.zoomRequest);
  const clearZoomRequest = useCityStore((s) => s.clearZoomRequest);

  const activeGoalRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
  } | null>(null);

  // Set initial isometric target once
  useEffect(() => {
    if (controlsRef.current) {
      camera.position.set(...INITIAL_ISOMETRIC_CAMERA.position);
      controlsRef.current.target.set(...INITIAL_ISOMETRIC_CAMERA.target);
      controlsRef.current.update();
      invalidate();
    }
  }, [camera, invalidate]);

  // Apply scripted camera focus goals (building click, district click, reset, overview)
  useEffect(() => {
    if (!cameraGoal || !controlsRef.current) return;
    if (isSoftwareGl) {
      // Snap cleanly on software WebGL so single-frame demand renders immediately show the target
      camera.position.set(...cameraGoal.position);
      controlsRef.current.target.set(...cameraGoal.target);
      controlsRef.current.update();
      activeGoalRef.current = null;
      clearCameraGoal();
      invalidate();
      return;
    }
    activeGoalRef.current = {
      pos: new THREE.Vector3(...cameraGoal.position),
      target: new THREE.Vector3(...cameraGoal.target),
    };
    invalidate();
  }, [cameraGoal, camera, clearCameraGoal, invalidate, isSoftwareGl]);

  // Handle bottom bar Zoom In / Zoom Out buttons
  useEffect(() => {
    if (!zoomRequest || !controlsRef.current) return;
    const controls = controlsRef.current;
    _offset.copy(camera.position).sub(controls.target);
    const currentDist = _offset.length();
    const factor = zoomRequest.type === 'in' ? 0.78 : 1.28;
    const nextDist = THREE.MathUtils.clamp(
      currentDist * factor,
      controls.minDistance,
      controls.maxDistance,
    );
    _offset.setLength(nextDist);
    const nextPos = controls.target.clone().add(_offset);

    if (isSoftwareGl) {
      camera.position.copy(nextPos);
      controls.update();
      clearZoomRequest();
      invalidate();
      return;
    }
    activeGoalRef.current = {
      pos: nextPos,
      target: controls.target.clone(),
    };
    clearZoomRequest();
    invalidate();
  }, [zoomRequest, camera, clearZoomRequest, invalidate, isSoftwareGl]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    const goal = activeGoalRef.current;
    if (!controls || !goal) return;

    const dt = Math.min(delta, 0.05);
    const k = 1 - Math.exp(-7.5 * dt);

    _goalPos.copy(goal.pos);
    _goalTarget.copy(goal.target);

    camera.position.lerp(_goalPos, k);
    controls.target.lerp(_goalTarget, k);
    controls.update();

    if (
      camera.position.distanceTo(_goalPos) < 0.15 &&
      controls.target.distanceTo(_goalTarget) < 0.12
    ) {
      camera.position.copy(_goalPos);
      controls.target.copy(_goalTarget);
      controls.update();
      activeGoalRef.current = null;
      clearCameraGoal();
    } else {
      invalidate();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping={!isSoftwareGl}
      dampingFactor={0.07}
      enableRotate
      enablePan
      enableZoom
      screenSpacePanning={false}
      minDistance={16}
      maxDistance={155}
      minPolarAngle={0.22}
      maxPolarAngle={Math.PI / 2 - 0.12}
      mouseButtons={{
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      }}
      onStart={() => {
        if (activeGoalRef.current) {
          activeGoalRef.current = null;
          clearCameraGoal();
        }
      }}
      onChange={() => {
        if (isSoftwareGl) invalidate();
      }}
    />
  );
}
