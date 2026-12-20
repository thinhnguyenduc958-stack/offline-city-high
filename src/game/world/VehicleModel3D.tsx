import type { RefObject } from 'react';
import type * as THREE from 'three';
import type { VehicleCategory } from '../types/gameTypes';

export interface VehicleModel3DProps {
  category: VehicleCategory;
  color: string;
  headlightsOn?: boolean;
  brakeLightsOn?: boolean;
  flWheelRef?: RefObject<THREE.Group | null>;
  frWheelRef?: RefObject<THREE.Group | null>;
  castShadow?: boolean;
}

function Wheel({
  position,
  radius = 0.34,
  width = 0.26,
  rimColor = '#cbd5e1',
  steerRef,
  castShadow,
}: {
  position: [number, number, number];
  radius?: number;
  width?: number;
  rimColor?: string;
  steerRef?: RefObject<THREE.Group | null>;
  castShadow?: boolean;
}) {
  return (
    <group ref={steerRef} position={position}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow={castShadow}>
        <cylinderGeometry args={[radius, radius, width, 16]} />
        <meshStandardMaterial color="#18181b" roughness={0.88} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius * 0.56, radius * 0.56, width + 0.02, 10]} />
        <meshStandardMaterial color={rimColor} roughness={0.28} metalness={0.8} />
      </mesh>
    </group>
  );
}

/**
 * Distinct procedural 3D chassis per vehicle category, facing -Z.
 * Reused for drivable cars, showroom window displays, and interior turntables.
 */
export function VehicleModel3D({
  category,
  color,
  headlightsOn = true,
  brakeLightsOn = false,
  flWheelRef,
  frWheelRef,
  castShadow = true,
}: VehicleModel3DProps) {
  const isSuv = category === 'suv';
  const isSport = category === 'sport';
  const isLuxury = category === 'luxury';
  const isEv = category === 'ev';

  const bodyLen = isLuxury ? 4.35 : isSuv ? 4.15 : isSport ? 4.0 : isEv ? 3.7 : 4.05;
  const bodyW = isSport ? 1.94 : isSuv ? 1.92 : isLuxury ? 1.9 : 1.82;
  const bodyH = isSuv ? 0.72 : isSport ? 0.48 : isLuxury ? 0.62 : 0.58;
  const wheelR = isSuv ? 0.39 : isSport ? 0.33 : 0.34;
  const chassisY = wheelR + bodyH * 0.44;
  const cabinW = bodyW - 0.24;
  const cabinH = isSuv ? 0.6 : isSport ? 0.4 : isLuxury ? 0.5 : 0.48;
  const cabinLen = isSuv ? 2.55 : isSport ? 1.72 : isLuxury ? 2.28 : 2.05;
  const cabinZ = isSuv ? 0.28 : isSport ? 0.22 : 0.14;
  const cabinY = chassisY + bodyH * 0.48 + cabinH * 0.46;
  const wheelX = bodyW * 0.5 + 0.01;
  const frontZ = -bodyLen * 0.31;
  const rearZ = bodyLen * 0.31;
  const rimColor = isLuxury ? '#fbbf24' : isSport ? '#e2e8f0' : '#94a3b8';

  return (
    <group>
      {/* Lower underbody skirt */}
      <mesh position={[0, wheelR * 0.65, 0]} castShadow={castShadow}>
        <boxGeometry args={[bodyW * 0.94, 0.14, bodyLen * 0.94]} />
        <meshStandardMaterial color="#0f172a" roughness={0.78} metalness={0.2} />
      </mesh>

      {/* Main painted chassis */}
      <mesh position={[0, chassisY, 0]} castShadow={castShadow} receiveShadow>
        <boxGeometry args={[bodyW, bodyH, bodyLen]} />
        <meshStandardMaterial
          color={color}
          roughness={isSport || isLuxury ? 0.2 : 0.28}
          metalness={isLuxury ? 0.62 : 0.46}
        />
      </mesh>

      {/* Hood accent slope */}
      <mesh
        position={[0, chassisY + bodyH * 0.44, -bodyLen * 0.29]}
        rotation={[0.08, 0, 0]}
        castShadow={castShadow}
      >
        <boxGeometry args={[bodyW * 0.92, 0.1, bodyLen * 0.32]} />
        <meshStandardMaterial color={color} roughness={0.24} metalness={0.5} />
      </mesh>

      {/* Cabin greenhouse glass */}
      <mesh position={[0, cabinY, cabinZ]} castShadow={castShadow}>
        <boxGeometry args={[cabinW, cabinH, cabinLen]} />
        <meshStandardMaterial color="#172554" roughness={0.1} metalness={0.72} />
      </mesh>

      {/* Painted roof cap */}
      <mesh position={[0, cabinY + cabinH * 0.5 + 0.035, cabinZ + 0.04]} castShadow={castShadow}>
        <boxGeometry args={[cabinW * 0.94, 0.08, cabinLen * 0.9]} />
        <meshStandardMaterial
          color={isLuxury ? '#0f172a' : color}
          roughness={0.22}
          metalness={0.55}
        />
      </mesh>

      {/* Category signature trims */}
      {isSport && (
        <group position={[0, chassisY + bodyH * 0.66, bodyLen * 0.42]}>
          <mesh position={[-0.62, 0, 0]}>
            <boxGeometry args={[0.08, 0.24, 0.12]} />
            <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.6} />
          </mesh>
          <mesh position={[0.62, 0, 0]}>
            <boxGeometry args={[0.08, 0.24, 0.12]} />
            <meshStandardMaterial color="#111827" roughness={0.4} metalness={0.6} />
          </mesh>
          <mesh position={[0, 0.13, 0.02]}>
            <boxGeometry args={[1.66, 0.06, 0.32]} />
            <meshStandardMaterial color="#0f172a" roughness={0.26} metalness={0.65} />
          </mesh>
        </group>
      )}
      {isSuv && (
        <group position={[0, cabinY + cabinH * 0.5 + 0.12, cabinZ + 0.06]}>
          <mesh position={[-cabinW * 0.38, 0, 0]}>
            <boxGeometry args={[0.07, 0.07, cabinLen * 0.72]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.35} metalness={0.8} />
          </mesh>
          <mesh position={[cabinW * 0.38, 0, 0]}>
            <boxGeometry args={[0.07, 0.07, cabinLen * 0.72]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.35} metalness={0.8} />
          </mesh>
        </group>
      )}
      {isLuxury && (
        <mesh position={[0, chassisY, -bodyLen * 0.5 - 0.015]}>
          <boxGeometry args={[0.88, bodyH * 0.56, 0.04]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.18} metalness={0.9} />
        </mesh>
      )}
      {isEv && (
        <mesh position={[0, chassisY + 0.05, -bodyLen * 0.5 - 0.015]}>
          <boxGeometry args={[bodyW * 0.78, 0.07, 0.04]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0ea5e9"
            emissiveIntensity={headlightsOn ? 1.2 : 0.3}
          />
        </mesh>
      )}

      {/* Headlights (-Z front) */}
      {[-bodyW * 0.34, bodyW * 0.34].map((hx) => (
        <mesh key={`hl-${hx}`} position={[hx, chassisY + 0.06, -bodyLen * 0.5 - 0.018]}>
          <boxGeometry args={[0.38, 0.14, 0.05]} />
          <meshStandardMaterial
            color={headlightsOn ? '#fef9c3' : '#cbd5e1'}
            emissive="#fde047"
            emissiveIntensity={headlightsOn ? 1.4 : 0.1}
          />
        </mesh>
      ))}

      {/* Taillights (+Z rear) */}
      {[-bodyW * 0.34, bodyW * 0.34].map((tx) => (
        <mesh key={`tl-${tx}`} position={[tx, chassisY + 0.07, bodyLen * 0.5 + 0.018]}>
          <boxGeometry args={[0.42, 0.13, 0.05]} />
          <meshStandardMaterial
            color="#dc2626"
            emissive="#ef4444"
            emissiveIntensity={brakeLightsOn ? 1.4 : 0.45}
          />
        </mesh>
      ))}

      {/* Wheels */}
      <Wheel
        position={[-wheelX, wheelR, frontZ]}
        radius={wheelR}
        rimColor={rimColor}
        steerRef={flWheelRef}
        castShadow={castShadow}
      />
      <Wheel
        position={[wheelX, wheelR, frontZ]}
        radius={wheelR}
        rimColor={rimColor}
        steerRef={frWheelRef}
        castShadow={castShadow}
      />
      <Wheel
        position={[-wheelX, wheelR, rearZ]}
        radius={wheelR}
        rimColor={rimColor}
        castShadow={castShadow}
      />
      <Wheel
        position={[wheelX, wheelR, rearZ]}
        radius={wheelR}
        rimColor={rimColor}
        castShadow={castShadow}
      />
    </group>
  );
}
