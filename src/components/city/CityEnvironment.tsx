import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  MARKING_Y,
  PARKING_LOTS,
  ROAD_COORDS,
  SIDEWALK_HEIGHT,
  terrainHeightAt,
} from '../../data/layout';

interface CityEnvironmentProps {
  isSoftwareGl: boolean;
}

function createSeededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

interface TreePlacement {
  x: number;
  y: number;
  z: number;
  scale: number;
  type: 'round' | 'pine';
  tint: string;
}

const CAR_COLORS = ['#dc2626', '#2563eb', '#f59e0b', '#10b981', '#f8fafc', '#475569', '#0ea5e9'];

const MOVING_VEHICLES = [
  // Outer ring loop clockwise on x,z = ±54
  { axis: 'x' as const, fixed: -55.7, dir: 1 as const, speed: 6.5, offset: -36, color: '#ef4444' },
  { axis: 'x' as const, fixed: -52.3, dir: -1 as const, speed: 5.8, offset: 22, color: '#f8fafc' },
  { axis: 'x' as const, fixed: 55.7, dir: -1 as const, speed: 6.2, offset: 14, color: '#2563eb' },
  { axis: 'x' as const, fixed: 52.3, dir: 1 as const, speed: 5.5, offset: -12, color: '#f59e0b' },
  { axis: 'z' as const, fixed: -55.7, dir: -1 as const, speed: 6.0, offset: -18, color: '#10b981' },
  { axis: 'z' as const, fixed: 55.7, dir: 1 as const, speed: 6.8, offset: -32, color: '#334155' },
  // Inner boulevards
  { axis: 'x' as const, fixed: -19.7, dir: -1 as const, speed: 5.2, offset: 8, color: '#0ea5e9' },
  { axis: 'x' as const, fixed: 19.7, dir: 1 as const, speed: 5.4, offset: -20, color: '#f97316' },
  { axis: 'z' as const, fixed: -16.3, dir: 1 as const, speed: 4.9, offset: 34, color: '#e11d48' },
  { axis: 'z' as const, fixed: 16.3, dir: -1 as const, speed: 5.1, offset: -4, color: '#6366f1' },
];

export function CityEnvironment({ isSoftwareGl }: CityEnvironmentProps) {
  const trunkRoundRef = useRef<THREE.InstancedMesh>(null);
  const crownRoundRef = useRef<THREE.InstancedMesh>(null);
  const trunkPineRef = useRef<THREE.InstancedMesh>(null);
  const crownPineARef = useRef<THREE.InstancedMesh>(null);
  const crownPineBRef = useRef<THREE.InstancedMesh>(null);
  const bushesRef = useRef<THREE.InstancedMesh>(null);
  const lampPoleRef = useRef<THREE.InstancedMesh>(null);
  const lampHeadRef = useRef<THREE.InstancedMesh>(null);
  const carRefs = useRef<Array<THREE.Group | null>>([]);
  const simTimeRef = useRef(0);

  // Deterministic urban + park + outer greenbelt trees
  const { roundTrees, pineTrees, bushes, lamps } = useMemo(() => {
    const rand = createSeededRandom(2026);
    const round: TreePlacement[] = [];
    const pine: TreePlacement[] = [];
    const bushList: Array<{ x: number; y: number; z: number; scale: number; tint: string }> = [];
    const lampList: Array<{ x: number; z: number; rotY: number }> = [];

    const roundTints = ['#4b7a44', '#58894d', '#3e6b3a', '#628d58', '#467340'];
    const pineTints = ['#2c5938', '#234a2e', '#356640', '#2b5235'];
    const bushTints = ['#3b6b37', '#487a40', '#325c2f', '#528246'];

    // 1. Boulevard trees neatly placed on block corners/edges (inside sidewalk, away from buildings)
    const blockSpots: Array<[number, number, 'round' | 'pine']> = [
      // Business NW (-36,-36)
      [-48, -48, 'round'], [-24, -48, 'round'], [-48, -24, 'round'], [-24, -24, 'round'],
      // Business HQ (0,-36)
      [-12, -48, 'round'], [12, -48, 'round'], [-12, -24, 'round'], [12, -24, 'round'],
      [10.2, -37.5, 'pine'], [-10.8, -36.5, 'pine'],
      // Tech NE (36,-36)
      [24, -48, 'pine'], [48, -48, 'pine'], [24, -24, 'round'], [48, -24, 'round'],
      [25.5, -36, 'round'], [46.5, -36, 'round'],
      // Commercial W (-36,0)
      [-48, -12, 'round'], [-24, -12, 'round'], [-48, 12, 'round'], [-24, 12, 'round'],
      // Tech E (36,0)
      [24, -12, 'pine'], [48, -12, 'pine'], [24, 12, 'round'], [48, 12, 'round'],
      // Commercial SW (-36,36) — keep north edge clear for Auto Showroom & KHU GIAO XE delivery lot
      [-49.2, 26, 'round'], [-48, 48, 'round'], [-24, 48, 'round'],
      [-35.5, 44.5, 'round'],
      // Residential S (0,36)
      [-12, 24, 'round'], [12, 24, 'round'], [-12, 48, 'round'], [12, 48, 'round'],
      [0.2, 45.2, 'pine'], [0.4, 34.5, 'round'],
      // Residential SE (36,36)
      [24, 24, 'round'], [48, 24, 'round'], [24, 48, 'pine'], [48, 48, 'pine'],
      [42, 26.5, 'round'], [30, 45.8, 'pine'],
    ];
    for (const [bx, bz, type] of blockSpots) {
      const target = type === 'round' ? round : pine;
      const tints = type === 'round' ? roundTints : pineTints;
      target.push({
        x: bx,
        y: SIDEWALK_HEIGHT,
        z: bz,
        scale: 0.9 + rand() * 0.28,
        type,
        tint: tints[Math.floor(rand() * tints.length)],
      });
    }

    // 2. Central Park lush tree groves (avoiding lake, bridge, paths, sports court, and buildings)
    const parkSpots: Array<[number, number, 'round' | 'pine']> = [
      [8.2, -8.5, 'round'], [10.4, -5.8, 'pine'], [5.5, -10.2, 'round'], [9.6, -2.5, 'round'],
      [-10.8, -3.5, 'round'], [-9.8, 2.5, 'pine'], [-10.5, 10.6, 'round'], [-1.8, 11.2, 'round'],
      [10.8, 2.8, 'pine'], [1.8, -10.8, 'round'], [4.4, -7.8, 'pine'], [-3.8, -10.8, 'pine'],
    ];
    for (const [px, pz, type] of parkSpots) {
      const target = type === 'round' ? round : pine;
      const tints = type === 'round' ? roundTints : pineTints;
      target.push({
        x: px,
        y: SIDEWALK_HEIGHT + 0.04,
        z: pz,
        scale: 0.92 + rand() * 0.35,
        type,
        tint: tints[Math.floor(rand() * tints.length)],
      });
    }

    // 3. Outer greenbelt forest ring framing the city naturally on rolling terrain
    for (let i = 0; i < 150; i++) {
      const angle = (i / 150) * Math.PI * 2 + (rand() - 0.5) * 0.08;
      const radius = 78 + rand() * 72;
      const tx = Math.cos(angle) * radius;
      const tz = Math.sin(angle) * radius;
      const ty = terrainHeightAt(tx, tz);
      const isPine = rand() > 0.42;
      const target = isPine ? pine : round;
      const tints = isPine ? pineTints : roundTints;
      target.push({
        x: tx,
        y: ty,
        z: tz,
        scale: 1.0 + rand() * 0.95,
        type: isPine ? 'pine' : 'round',
        tint: tints[Math.floor(rand() * tints.length)],
      });
    }

    // 4. Shrubs / bushes bordering plazas and park paths
    const bushCenters: Array<[number, number]> = [
      [-12, -26], [-10, -26], [10, -26], [12, -26],
      [-26, -12], [-26, 2], [-46, -10], [-46, 2],
      [25, -24], [47, -24], [25, -47], [47, -47],
      [-9, 25], [-7, 25], [7, 25], [9, 25],
      [25, 45], [27, 45], [45, 27], [47, 27],
      // Park path accents
      [-2.2, -9.2], [2.2, -9.2], [2.2, 9.2], [8.8, -5.0], [-9.2, 5.2], [9.8, -9.8],
      [-10.2, 5.6], [-2.5, 5.2], [2.4, -5.8], [6.8, -9.4],
    ];
    for (const [bx, bz] of bushCenters) {
      for (let k = 0; k < 2; k++) {
        bushList.push({
          x: bx + (rand() - 0.5) * 2.2,
          y: SIDEWALK_HEIGHT + 0.04,
          z: bz + (rand() - 0.5) * 2.2,
          scale: 0.72 + rand() * 0.45,
          tint: bushTints[Math.floor(rand() * bushTints.length)],
        });
      }
    }

    // 5. Street lights along the major boulevards
    for (const rz of ROAD_COORDS) {
      for (const x of [-42, -30, -6, 6, 30, 42]) {
        lampList.push({ x, z: rz + (rz < 0 ? 4.2 : -4.2), rotY: rz < 0 ? Math.PI : 0 });
      }
    }

    return { roundTrees: round, pineTrees: pine, bushes: bushList, lamps: lampList };
  }, []);

  // Populate InstancedMesh matrices and per-instance colors once
  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    if (trunkRoundRef.current && crownRoundRef.current) {
      roundTrees.forEach((t, i) => {
        dummy.position.set(t.x, t.y + 0.9 * t.scale, t.z);
        dummy.rotation.set(0, i * 0.7, 0);
        dummy.scale.setScalar(t.scale);
        dummy.updateMatrix();
        trunkRoundRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(t.x, t.y + 2.4 * t.scale, t.z);
        dummy.scale.set(t.scale * 1.08, t.scale * 0.98, t.scale * 1.08);
        dummy.updateMatrix();
        crownRoundRef.current!.setMatrixAt(i, dummy.matrix);
        color.set(t.tint);
        crownRoundRef.current!.setColorAt(i, color);
      });
      trunkRoundRef.current.instanceMatrix.needsUpdate = true;
      crownRoundRef.current.instanceMatrix.needsUpdate = true;
      if (crownRoundRef.current.instanceColor) crownRoundRef.current.instanceColor.needsUpdate = true;
      trunkRoundRef.current.computeBoundingSphere();
      crownRoundRef.current.computeBoundingSphere();
    }

    if (trunkPineRef.current && crownPineARef.current && crownPineBRef.current) {
      pineTrees.forEach((t, i) => {
        dummy.position.set(t.x, t.y + 0.75 * t.scale, t.z);
        dummy.rotation.set(0, i * 1.1, 0);
        dummy.scale.setScalar(t.scale);
        dummy.updateMatrix();
        trunkPineRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(t.x, t.y + 2.2 * t.scale, t.z);
        dummy.scale.setScalar(t.scale);
        dummy.updateMatrix();
        crownPineARef.current!.setMatrixAt(i, dummy.matrix);
        color.set(t.tint);
        crownPineARef.current!.setColorAt(i, color);

        dummy.position.set(t.x, t.y + 3.45 * t.scale, t.z);
        dummy.scale.setScalar(t.scale * 0.78);
        dummy.updateMatrix();
        crownPineBRef.current!.setMatrixAt(i, dummy.matrix);
        color.set(t.tint).offsetHSL(0, 0.02, 0.05);
        crownPineBRef.current!.setColorAt(i, color);
      });
      trunkPineRef.current.instanceMatrix.needsUpdate = true;
      crownPineARef.current.instanceMatrix.needsUpdate = true;
      crownPineBRef.current.instanceMatrix.needsUpdate = true;
      if (crownPineARef.current.instanceColor) crownPineARef.current.instanceColor.needsUpdate = true;
      if (crownPineBRef.current.instanceColor) crownPineBRef.current.instanceColor.needsUpdate = true;
      trunkPineRef.current.computeBoundingSphere();
      crownPineARef.current.computeBoundingSphere();
      crownPineBRef.current.computeBoundingSphere();
    }

    if (bushesRef.current) {
      bushes.forEach((b, i) => {
        dummy.position.set(b.x, b.y + 0.34 * b.scale, b.z);
        dummy.rotation.set(0, i * 0.9, 0);
        dummy.scale.set(b.scale * 1.25, b.scale * 0.72, b.scale * 1.1);
        dummy.updateMatrix();
        bushesRef.current!.setMatrixAt(i, dummy.matrix);
        color.set(b.tint);
        bushesRef.current!.setColorAt(i, color);
      });
      bushesRef.current.instanceMatrix.needsUpdate = true;
      if (bushesRef.current.instanceColor) bushesRef.current.instanceColor.needsUpdate = true;
      bushesRef.current.computeBoundingSphere();
    }

    if (lampPoleRef.current && lampHeadRef.current) {
      lamps.forEach((l, i) => {
        dummy.position.set(l.x, SIDEWALK_HEIGHT + 1.9, l.z);
        dummy.rotation.set(0, l.rotY, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        lampPoleRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(l.x, SIDEWALK_HEIGHT + 3.82, l.z);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        lampHeadRef.current!.setMatrixAt(i, dummy.matrix);
      });
      lampPoleRef.current.instanceMatrix.needsUpdate = true;
      lampHeadRef.current.instanceMatrix.needsUpdate = true;
      lampPoleRef.current.computeBoundingSphere();
      lampHeadRef.current.computeBoundingSphere();
    }
  }, [roundTrees, pineTrees, bushes, lamps]);

  // Gently animate decorative road vehicles on hardware GPUs (stationary on software WebGL to avoid stalls)
  useFrame((_, delta) => {
    if (isSoftwareGl) return;
    simTimeRef.current += Math.min(delta, 0.05);
    const t = simTimeRef.current;
    const span = 112;
    for (let i = 0; i < MOVING_VEHICLES.length; i++) {
      const group = carRefs.current[i];
      if (!group) continue;
      const v = MOVING_VEHICLES[i];
      const raw = (v.offset + t * v.speed * v.dir + span * 10.5) % span;
      const coord = raw - span / 2;
      if (v.axis === 'x') {
        group.position.set(coord, MARKING_Y + 0.02, v.fixed);
      } else {
        group.position.set(v.fixed, MARKING_Y + 0.02, coord);
      }
    }
  });

  // Deterministic parked cars matching PARKING_LOTS
  const parkedCars = useMemo(() => {
    const cars: Array<{ x: number; z: number; color: string; key: string }> = [];
    let colorIdx = 0;
    for (const lot of PARKING_LOTS) {
      const slotW = lot.width / lot.slots;
      for (const sIdx of lot.parkedIndices) {
        const cx = lot.x - lot.width / 2 + slotW * (sIdx + 0.5);
        cars.push({
          x: cx,
          z: lot.z + 0.15,
          color: CAR_COLORS[colorIdx % CAR_COLORS.length],
          key: `${lot.id}-car-${sIdx}`,
        });
        colorIdx += 1;
      }
    }
    return cars;
  }, []);

  return (
    <group name="city-environment">
      {/* Instanced Deciduous Trees */}
      <instancedMesh
        ref={trunkRoundRef}
        args={[undefined, undefined, roundTrees.length]}
        castShadow
      >
        <cylinderGeometry args={[0.16, 0.24, 1.8, 6]} />
        <meshStandardMaterial color="#7a5638" roughness={0.9} />
      </instancedMesh>
      <instancedMesh
        ref={crownRoundRef}
        args={[undefined, undefined, roundTrees.length]}
        castShadow
        receiveShadow
      >
        <icosahedronGeometry args={[1.45, 0]} />
        <meshStandardMaterial color="#ffffff" roughness={0.88} flatShading />
      </instancedMesh>

      {/* Instanced Layered Pine Trees */}
      <instancedMesh
        ref={trunkPineRef}
        args={[undefined, undefined, pineTrees.length]}
        castShadow
      >
        <cylinderGeometry args={[0.14, 0.22, 1.5, 6]} />
        <meshStandardMaterial color="#69482e" roughness={0.92} />
      </instancedMesh>
      <instancedMesh
        ref={crownPineARef}
        args={[undefined, undefined, pineTrees.length]}
        castShadow
        receiveShadow
      >
        <coneGeometry args={[1.35, 2.3, 6]} />
        <meshStandardMaterial color="#ffffff" roughness={0.9} flatShading />
      </instancedMesh>
      <instancedMesh
        ref={crownPineBRef}
        args={[undefined, undefined, pineTrees.length]}
        castShadow
        receiveShadow
      >
        <coneGeometry args={[1.05, 1.9, 6]} />
        <meshStandardMaterial color="#ffffff" roughness={0.9} flatShading />
      </instancedMesh>

      {/* Instanced Bushes */}
      <instancedMesh
        ref={bushesRef}
        args={[undefined, undefined, bushes.length]}
        castShadow
      >
        <dodecahedronGeometry args={[0.68, 0]} />
        <meshStandardMaterial color="#ffffff" roughness={0.9} flatShading />
      </instancedMesh>

      {/* Instanced Street Lights */}
      <instancedMesh
        ref={lampPoleRef}
        args={[undefined, undefined, lamps.length]}
        castShadow
      >
        <cylinderGeometry args={[0.07, 0.1, 3.8, 6]} />
        <meshStandardMaterial color="#475569" roughness={0.45} metalness={0.65} />
      </instancedMesh>
      <instancedMesh ref={lampHeadRef} args={[undefined, undefined, lamps.length]}>
        <sphereGeometry args={[0.2, 8, 8]} />
        <meshStandardMaterial
          color="#fef9c3"
          emissive="#fde047"
          emissiveIntensity={0.6}
          roughness={0.25}
        />
      </instancedMesh>

      {/* Park Benches in Central Park */}
      {[
        [1.8, -5.8, Math.PI / 2],
        [-2.2, 6.2, -Math.PI / 2],
        [4.8, 1.9, 0],
        [-5.2, 1.9, 0],
      ].map(([bx, bz, rotY], idx) => (
        <group
          key={`bench-${idx}`}
          position={[bx, SIDEWALK_HEIGHT + 0.06, bz]}
          rotation={[0, rotY, 0]}
        >
          <mesh position={[0, 0.28, 0]} castShadow>
            <boxGeometry args={[1.5, 0.12, 0.5]} />
            <meshStandardMaterial color="#9e6d43" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.52, -0.22]} castShadow>
            <boxGeometry args={[1.5, 0.34, 0.08]} />
            <meshStandardMaterial color="#875a35" roughness={0.82} />
          </mesh>
          {[-0.6, 0.6].map((lx) => (
            <mesh key={lx} position={[lx, 0.14, 0]}>
              <boxGeometry args={[0.12, 0.28, 0.46]} />
              <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.5} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Parked stylized composite cars */}
      {parkedCars.map((c) => (
        <StylizedCar key={c.key} position={[c.x, SIDEWALK_HEIGHT + 0.06, c.z]} rotationY={Math.PI / 2} color={c.color} />
      ))}

      {/* Road vehicles */}
      {MOVING_VEHICLES.map((v, i) => (
        <group
          key={`car-move-${i}`}
          ref={(el) => {
            carRefs.current[i] = el;
          }}
          position={[
            v.axis === 'x' ? v.offset : v.fixed,
            MARKING_Y + 0.02,
            v.axis === 'x' ? v.fixed : v.offset,
          ]}
          rotation={[
            0,
            v.axis === 'x' ? (v.dir > 0 ? 0 : Math.PI) : v.dir > 0 ? -Math.PI / 2 : Math.PI / 2,
            0,
          ]}
        >
          <StylizedCar position={[0, 0, 0]} rotationY={0} color={v.color} />
        </group>
      ))}
    </group>
  );
}

interface StylizedCarProps {
  position: [number, number, number];
  rotationY: number;
  color: string;
}

function StylizedCar({ position, rotationY, color }: StylizedCarProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Chassis body */}
      <mesh position={[0, 0.36, 0]} castShadow>
        <boxGeometry args={[2.15, 0.44, 1.08]} />
        <meshStandardMaterial color={color} roughness={0.34} metalness={0.28} />
      </mesh>
      {/* Cabin greenhouse */}
      <mesh position={[-0.1, 0.72, 0]} castShadow>
        <boxGeometry args={[1.18, 0.38, 0.94]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.18} metalness={0.45} />
      </mesh>
      {/* 4 wheels */}
      {[
        [-0.65, -0.52],
        [0.65, -0.52],
        [-0.65, 0.52],
        [0.65, 0.52],
      ].map(([wx, wz], idx) => (
        <mesh
          key={idx}
          position={[wx, 0.18, wz]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.18, 0.18, 0.14, 10]} />
          <meshStandardMaterial color="#1e293b" roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}
