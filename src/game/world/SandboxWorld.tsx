import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CITY_LOCATIONS,
  COLLECTIBLES_CATALOG,
  CRIMINAL_MISSIONS,
} from '../data/sandboxData';
import type {
  ActiveActivityState,
  PoliceUnitState,
  TrafficVehicleState,
} from '../types/sandboxTypes';
import { useGameStore } from '../../store/gameStore';
import { getGroundHeightAt } from './WorldCollision';
import { VehicleModel3D } from './VehicleModel3D';

function useSignTexture(text: string, accent: string, subText?: string): THREE.CanvasTexture {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = subText ? 160 : 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, canvas.width, 16);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const maxW = canvas.width - 36;
      let fontSize = subText ? 46 : 50;
      ctx.font = `800 ${fontSize}px Inter, system-ui, sans-serif`;
      while (fontSize > 24 && ctx.measureText(text).width > maxW) {
        fontSize -= 2;
        ctx.font = `800 ${fontSize}px Inter, system-ui, sans-serif`;
      }
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(text, canvas.width / 2, subText ? 66 : 70, maxW);

      if (subText) {
        ctx.font = '700 28px Inter, system-ui, sans-serif';
        ctx.fillStyle = accent;
        ctx.fillText(subText, canvas.width / 2, 118, maxW);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [text, accent, subText]);

  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  return texture;
}

function TrafficVehicleMesh({ vehicle }: { vehicle: TrafficVehicleState }) {
  const groundY = useMemo(() => getGroundHeightAt(vehicle.x, vehicle.z), [vehicle.x, vehicle.z]);
  const lockTex = useSignTexture(
    vehicle.isPolice ? 'CÔNG VỤ' : 'ĐÃ KHÓA',
    vehicle.isPolice ? '#3b82f6' : '#f59e0b',
  );

  return (
    <group position={[vehicle.x, groundY, vehicle.z]} rotation={[0, vehicle.yaw, 0]}>
      <VehicleModel3D
        category={vehicle.category}
        color={vehicle.color}
        headlightsOn={false}
        castShadow
      />
      {vehicle.isPolice && (
        <group position={[0, 1.56, 0.1]}>
          <mesh position={[-0.24, 0, 0]}>
            <boxGeometry args={[0.38, 0.11, 0.18]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.6} />
          </mesh>
          <mesh position={[0.24, 0, 0]}>
            <boxGeometry args={[0.38, 0.11, 0.18]} />
            <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={1.6} />
          </mesh>
        </group>
      )}
      {vehicle.isProtected && (
        <mesh position={[0, 2.35, 0]}>
          <planeGeometry args={[1.6, 0.42]} />
          <meshBasicMaterial map={lockTex} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

function PoliceUnitActor({
  unit,
  isPursuing,
}: {
  unit: PoliceUnitState;
  isPursuing: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const redRef = useRef<THREE.MeshStandardMaterial>(null);
  const blueRef = useRef<THREE.MeshStandardMaterial>(null);
  const targetRef = useRef({ x: unit.x, z: unit.z, yaw: unit.yaw });

  useEffect(() => {
    targetRef.current = { x: unit.x, z: unit.z, yaw: unit.yaw };
  }, [unit.x, unit.z, unit.yaw]);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const g = groupRef.current;
    if (g) {
      const t = targetRef.current;
      g.position.x = THREE.MathUtils.lerp(g.position.x, t.x, Math.min(1, dt * 8));
      g.position.z = THREE.MathUtils.lerp(g.position.z, t.z, Math.min(1, dt * 8));
      g.position.y = getGroundHeightAt(g.position.x, g.position.z);
      let diff = t.yaw - g.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      g.rotation.y += diff * Math.min(1, dt * 8);
    }

    const phase = Math.sin(clock.getElapsedTime() * (isPursuing ? 18 : 6));
    if (redRef.current) {
      redRef.current.emissiveIntensity = isPursuing ? (phase > 0 ? 3.2 : 0.25) : 0.8;
    }
    if (blueRef.current) {
      blueRef.current.emissiveIntensity = isPursuing ? (phase <= 0 ? 3.2 : 0.25) : 0.8;
    }
  });

  if (!unit.active) return null;

  if (unit.kind === 'foot') {
    return (
      <group
        ref={groupRef}
        position={[unit.x, getGroundHeightAt(unit.x, unit.z), unit.z]}
        rotation={[0, unit.yaw, 0]}
      >
        <mesh position={[-0.14, 0.42, 0]} castShadow>
          <boxGeometry args={[0.18, 0.84, 0.2]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>
        <mesh position={[0.14, 0.42, 0]} castShadow>
          <boxGeometry args={[0.18, 0.84, 0.2]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.12, 0]} castShadow>
          <boxGeometry args={[0.52, 0.62, 0.3]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.16, -0.16]}>
          <boxGeometry args={[0.12, 0.12, 0.04]} />
          <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 1.62, 0]} castShadow>
          <sphereGeometry args={[0.2, 12, 12]} />
          <meshStandardMaterial color="#f1c27d" roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.79, 0]} castShadow>
          <cylinderGeometry args={[0.23, 0.21, 0.12, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.6} />
        </mesh>
        {isPursuing && (
          <mesh position={[0, 2.25, 0]}>
            <octahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2.0} />
          </mesh>
        )}
      </group>
    );
  }

  return (
    <group
      ref={groupRef}
      position={[unit.x, getGroundHeightAt(unit.x, unit.z), unit.z]}
      rotation={[0, unit.yaw, 0]}
    >
      <VehicleModel3D category="sedan" color="#0f172a" headlightsOn castShadow />
      {/* White police door stripe */}
      <mesh position={[0, 0.72, 0.1]}>
        <boxGeometry args={[1.86, 0.34, 1.45]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} metalness={0.2} />
      </mesh>
      {/* Roof light bar */}
      <mesh position={[0, 1.49, 0.1]}>
        <boxGeometry args={[1.05, 0.08, 0.24]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[-0.28, 1.56, 0.1]}>
        <boxGeometry args={[0.4, 0.1, 0.18]} />
        <meshStandardMaterial ref={redRef} color="#ef4444" emissive="#ef4444" emissiveIntensity={1.2} />
      </mesh>
      <mesh position={[0.28, 1.56, 0.1]}>
        <boxGeometry args={[0.4, 0.1, 0.18]} />
        <meshStandardMaterial ref={blueRef} color="#3b82f6" emissive="#3b82f6" emissiveIntensity={1.2} />
      </mesh>
    </group>
  );
}

function CollectibleCrystal({
  id,
  x,
  z,
}: {
  id: string;
  x: number;
  z: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const groundY = useMemo(() => getGroundHeightAt(x, z), [x, z]);

  useFrame(({ clock }) => {
    const m = meshRef.current;
    if (!m) return;
    const t = clock.getElapsedTime();
    m.rotation.y = t * 1.8;
    m.position.y = groundY + 1.05 + Math.sin(t * 2.5 + x) * 0.22;
  });

  return (
    <group name={`collectible-${id}`}>
      <mesh position={[x, groundY + 0.04, z]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.55, 0.82, 24]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={meshRef} position={[x, groundY + 1.05, z]} castShadow>
        <octahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#f59e0b"
          emissiveIntensity={1.15}
          roughness={0.18}
          metalness={0.8}
        />
      </mesh>
    </group>
  );
}

function LocationBeacon({
  name,
  x,
  z,
  color,
}: {
  name: string;
  x: number;
  z: number;
  color: string;
}) {
  const groundY = useMemo(() => getGroundHeightAt(x, z), [x, z]);
  const signTex = useSignTexture(name, color, '[E] DỊCH VỤ');
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    const s = 1 + Math.sin(clock.getElapsedTime() * 2.4 + z) * 0.08;
    ringRef.current.scale.set(s, s, 1);
  });

  return (
    <group position={[x, groundY, z]}>
      <mesh ref={ringRef} position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.15, 1.55, 28]} />
        <meshBasicMaterial color={color} transparent opacity={0.82} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 1.25, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 2.5, 8]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.45} metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 2.8, 0]}>
        <planeGeometry args={[2.55, 0.8]} />
        <meshBasicMaterial map={signTex} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function CheckpointBeacon({
  x,
  z,
  color,
  radius = 3.2,
}: {
  x: number;
  z: number;
  color: string;
  radius?: number;
}) {
  const groundY = useMemo(() => getGroundHeightAt(x, z), [x, z]);
  const beamRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!beamRef.current) return;
    const mat = beamRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity = 0.14 + Math.sin(clock.getElapsedTime() * 3.8) * 0.06;
  });

  return (
    <group position={[x, groundY, z]}>
      <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius * 0.72, radius, 36]} />
        <meshBasicMaterial color={color} transparent opacity={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={beamRef} position={[0, 9, 0]}>
        <cylinderGeometry args={[radius * 0.55, radius * 0.85, 18, 24, 1, true]} />
        <meshBasicMaterial color={color} transparent opacity={0.18} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

function RaceOpponentCar({
  opp,
}: {
  opp: NonNullable<ActiveActivityState['opponents']>[number];
}) {
  const groupRef = useRef<THREE.Group>(null);
  const targetRef = useRef({ x: opp.x, z: opp.z, yaw: opp.yaw });

  useEffect(() => {
    targetRef.current = { x: opp.x, z: opp.z, yaw: opp.yaw };
  }, [opp.x, opp.z, opp.yaw]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const g = groupRef.current;
    if (!g) return;
    g.position.x = THREE.MathUtils.lerp(g.position.x, targetRef.current.x, Math.min(1, dt * 8));
    g.position.z = THREE.MathUtils.lerp(g.position.z, targetRef.current.z, Math.min(1, dt * 8));
    g.position.y = getGroundHeightAt(g.position.x, g.position.z);
    g.rotation.y = targetRef.current.yaw;
  });

  return (
    <group
      ref={groupRef}
      position={[opp.x, getGroundHeightAt(opp.x, opp.z), opp.z]}
      rotation={[0, opp.yaw, 0]}
    >
      <VehicleModel3D category={opp.category} color={opp.color} headlightsOn castShadow />
    </group>
  );
}

function SandboxController() {
  const accRef = useRef(0);
  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    accRef.current += dt;
    if (accRef.current >= 0.12) {
      const step = accRef.current;
      accRef.current = 0;
      useGameStore.getState().stepSandbox(step);
    }
  });
  return null;
}

export function SandboxWorld() {
  const inShowroomInterior = useGameStore((s) => s.inShowroomInterior);
  const trafficVehicles = useGameStore((s) => s.trafficVehicles);
  const policeUnits = useGameStore((s) => s.policeUnits);
  const wantedLevel = useGameStore((s) => s.wanted.level);
  const collectiblesFound = useGameStore((s) => s.collectiblesFound);
  const activeActivity = useGameStore((s) => s.activeActivity);
  const criminalMissions = useGameStore((s) => s.criminalMissions);

  if (inShowroomInterior) {
    return null;
  }

  const activeCriminalStage = (() => {
    for (const def of CRIMINAL_MISSIONS) {
      const prog = criminalMissions[def.id];
      if (prog && prog.status === 'active') {
        const st = def.stages[prog.stageIdx];
        if (st && st.type === 'reach') {
          return { x: st.x, z: st.z, radius: st.radius };
        }
      }
    }
    return null;
  })();

  return (
    <group name="sandbox-world-v3">
      <SandboxController />

      {/* Parked & protected traffic vehicles eligible for theft system */}
      {trafficVehicles.map((tv) => (
        <TrafficVehicleMesh key={tv.id} vehicle={tv} />
      ))}

      {/* Police patrol cars & foot officer */}
      {policeUnits.map((unit) => (
        <PoliceUnitActor
          key={unit.id}
          unit={unit}
          isPursuing={wantedLevel > 0 && (unit.aiState === 'pursue' || unit.aiState === 'investigate')}
        />
      ))}

      {/* 8 Skyline Exploration Collectibles */}
      {COLLECTIBLES_CATALOG.filter((c) => !collectiblesFound.includes(c.id)).map((c) => (
        <CollectibleCrystal key={c.id} id={c.id} x={c.x} z={c.z} />
      ))}

      {/* 11 interactive city location beacons (Auto Showroom has its own building) */}
      {CITY_LOCATIONS.filter((l) => l.id !== 'auto_dealership_01').map((loc) => (
        <LocationBeacon
          key={loc.id}
          name={loc.shortLabel.toUpperCase()}
          x={loc.x}
          z={loc.z}
          color={loc.color}
        />
      ))}

      {/* Active Street Activity Checkpoint & Race AI Opponents */}
      {activeActivity && (
        <>
          <CheckpointBeacon
            x={activeActivity.targetX}
            z={activeActivity.targetZ}
            color={
              activeActivity.kind === 'race'
                ? '#ef4444'
                : activeActivity.kind === 'taxi'
                  ? '#facc15'
                  : activeActivity.kind === 'delivery'
                    ? '#0ea5e9'
                    : '#10b981'
            }
            radius={activeActivity.kind === 'race' ? 4.2 : 3.4}
          />
          {activeActivity.opponents?.map((opp) => (
            <RaceOpponentCar key={opp.name} opp={opp} />
          ))}
        </>
      )}

      {/* Active Criminal Mission Beacon */}
      {activeCriminalStage && (
        <CheckpointBeacon
          x={activeCriminalStage.x}
          z={activeCriminalStage.z}
          color="#a855f7"
          radius={Math.min(4.8, Math.max(2.6, activeCriminalStage.radius * 0.72))}
        />
      )}
    </group>
  );
}
