import { useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useCityStore } from '../../store/cityStore';
import { playerRuntime, useGameStore, vehicleRuntime } from '../../store/gameStore';
import { computeEnvironmentLighting } from '../systems/WeatherDayNightSystem';

export function DrivableVehicle() {
  const groupRef = useRef<THREE.Group>(null);
  const flWheelRef = useRef<THREE.Mesh>(null);
  const frWheelRef = useRef<THREE.Mesh>(null);
  const checkTimerRef = useRef(0);
  const [isNearby, setIsNearby] = useState(false);
  const activeVehicleId = useGameStore((s) => s.activeVehicleId);
  const ownedVehicles = useGameStore((s) => s.ownedVehicles);
  const isDriving = useGameStore((s) => s.isDriving);
  const gamePhase = useGameStore((s) => s.gamePhase);
  const viewMode = useGameStore((s) => s.viewMode);
  const weather = useGameStore((s) => s.weather);
  const gameTimeMinutes = useCityStore((s) => s.gameTimeMinutes);

  const owned = ownedVehicles.find((v) => v.vehicleId === activeVehicleId);
  const nightFactor = computeEnvironmentLighting(gameTimeMinutes, weather).nightFactor;
  const headlightsOn = nightFactor > 0.35 || weather === 'rain' || isDriving;

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    g.position.set(vehicleRuntime.x, vehicleRuntime.y + 0.04, vehicleRuntime.z);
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

  if (!owned) return null;

  const showPrompt = !isDriving && isNearby && gamePhase === 'playing' && viewMode === 'play';

  return (
    <group
      ref={groupRef}
      name="player-vehicle"
      position={[vehicleRuntime.x, vehicleRuntime.y + 0.04, vehicleRuntime.z]}
      rotation={[0, vehicleRuntime.yaw, 0]}
    >
      {/* Chassis body facing -Z */}
      <mesh position={[0, 0.48, 0]} castShadow>
        <boxGeometry args={[1.82, 0.62, 3.85]} />
        <meshStandardMaterial color={owned.color} roughness={0.28} metalness={0.45} />
      </mesh>
      {/* Cabin greenhouse */}
      <mesh position={[0, 0.98, 0.16]} castShadow>
        <boxGeometry args={[1.56, 0.52, 2.05]} />
        <meshStandardMaterial color="#1e293b" roughness={0.14} metalness={0.6} />
      </mesh>
      {/* Roof cap */}
      <mesh position={[0, 1.25, 0.16]} castShadow>
        <boxGeometry args={[1.48, 0.08, 1.92]} />
        <meshStandardMaterial color={owned.color} roughness={0.28} metalness={0.45} />
      </mesh>

      {/* Headlights (-Z front) */}
      {[-0.6, 0.6].map((hx) => (
        <mesh key={`hl-${hx}`} position={[hx, 0.54, -1.94]}>
          <boxGeometry args={[0.38, 0.16, 0.06]} />
          <meshStandardMaterial
            color={headlightsOn ? '#fef9c3' : '#cbd5e1'}
            emissive="#fde047"
            emissiveIntensity={headlightsOn ? 1.4 : 0.1}
          />
        </mesh>
      ))}
      {/* Taillights (+Z rear) */}
      {[-0.6, 0.6].map((tx) => (
        <mesh key={`tl-${tx}`} position={[tx, 0.56, 1.94]}>
          <boxGeometry args={[0.42, 0.14, 0.06]} />
          <meshStandardMaterial
            color="#dc2626"
            emissive="#ef4444"
            emissiveIntensity={isDriving ? 1.1 : 0.25}
          />
        </mesh>
      ))}

      {/* Wheels */}
      <mesh ref={flWheelRef} position={[-0.92, 0.34, -1.16]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.34, 0.34, 0.26, 14]} />
        <meshStandardMaterial color="#18181b" roughness={0.85} />
      </mesh>
      <mesh ref={frWheelRef} position={[0.92, 0.34, -1.16]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.34, 0.34, 0.26, 14]} />
        <meshStandardMaterial color="#18181b" roughness={0.85} />
      </mesh>
      <mesh position={[-0.92, 0.34, 1.18]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.34, 0.34, 0.26, 14]} />
        <meshStandardMaterial color="#18181b" roughness={0.85} />
      </mesh>
      <mesh position={[0.92, 0.34, 1.18]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.34, 0.34, 0.26, 14]} />
        <meshStandardMaterial color="#18181b" roughness={0.85} />
      </mesh>

      {showPrompt && (
        <Html position={[0, 1.62, 0]} center zIndexRange={[2, 0]} style={{ pointerEvents: 'none' }}>
          <div className="whitespace-nowrap rounded-md border border-sky-400/50 bg-slate-950/88 px-2 py-0.5 text-[10px] font-bold text-white shadow">
            [F] Lên xe
          </div>
        </Html>
      )}
    </group>
  );
}
