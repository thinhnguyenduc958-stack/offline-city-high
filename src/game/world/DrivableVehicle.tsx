import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VEHICLES_CATALOG } from '../data/worldCatalogData';
import { useCityStore } from '../../store/cityStore';
import { playerRuntime, useGameStore, vehicleRuntime } from '../../store/gameStore';
import { computeEnvironmentLighting } from '../systems/WeatherDayNightSystem';
import { VehicleModel3D } from './VehicleModel3D';

function createPromptTex(label: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(0, canvas.height - 8, canvas.width, 8);
    ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, canvas.width / 2, canvas.height / 2 - 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function DrivableVehicle() {
  const groupRef = useRef<THREE.Group>(null);
  const flWheelRef = useRef<THREE.Group>(null);
  const frWheelRef = useRef<THREE.Group>(null);
  const checkTimerRef = useRef(0);
  const [isNearby, setIsNearby] = useState(false);

  const activeVehicleId = useGameStore((s) => s.activeVehicleId);
  const ownedVehicles = useGameStore((s) => s.ownedVehicles);
  const isDriving = useGameStore((s) => s.isDriving);
  const gamePhase = useGameStore((s) => s.gamePhase);
  const viewMode = useGameStore((s) => s.viewMode);
  const inShowroomInterior = useGameStore((s) => s.inShowroomInterior);
  const weather = useGameStore((s) => s.weather);
  const gameTimeMinutes = useCityStore((s) => s.gameTimeMinutes);

  const owned = ownedVehicles.find((v) => v.vehicleId === activeVehicleId);
  const spec = VEHICLES_CATALOG.find((v) => v.id === activeVehicleId);
  const nightFactor = computeEnvironmentLighting(gameTimeMinutes, weather).nightFactor;
  const headlightsOn = nightFactor > 0.35 || weather === 'rain' || isDriving;

  const promptTex = useMemo(
    () => createPromptTex(`[F] Lên xe · ${spec?.name ?? ''}`),
    [spec?.name],
  );
  useEffect(() => () => promptTex.dispose(), [promptTex]);

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    g.position.set(vehicleRuntime.x, vehicleRuntime.y + 0.02, vehicleRuntime.z);
    g.rotation.y = vehicleRuntime.yaw;
    if (flWheelRef.current) flWheelRef.current.rotation.y = -vehicleRuntime.steerAngle;
    if (frWheelRef.current) frWheelRef.current.rotation.y = -vehicleRuntime.steerAngle;

    checkTimerRef.current += delta;
    if (checkTimerRef.current >= 0.2) {
      checkTimerRef.current = 0;
      const dist = Math.hypot(
        playerRuntime.x - vehicleRuntime.x,
        playerRuntime.z - vehicleRuntime.z,
      );
      const near = !isDriving && dist < 6.5;
      if (near !== isNearby) setIsNearby(near);
    }
  });

  if (!owned || !spec || inShowroomInterior) return null;

  const showPrompt = !isDriving && isNearby && gamePhase === 'playing' && viewMode === 'play';

  return (
    <group
      ref={groupRef}
      name="player-vehicle"
      position={[vehicleRuntime.x, vehicleRuntime.y + 0.02, vehicleRuntime.z]}
      rotation={[0, vehicleRuntime.yaw, 0]}
    >
      <VehicleModel3D
        category={spec.category}
        color={owned.color}
        headlightsOn={headlightsOn}
        brakeLightsOn={isDriving}
        flWheelRef={flWheelRef}
        frWheelRef={frWheelRef}
      />

      {showPrompt && (
        <mesh position={[0, 1.85, 0]}>
          <planeGeometry args={[2.55, 0.48]} />
          <meshBasicMaterial map={promptTex} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}
