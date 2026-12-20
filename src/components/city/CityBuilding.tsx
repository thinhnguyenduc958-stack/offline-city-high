import { useRef } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import { PAD_Y } from '../../data/layout';
import type { BuildingData } from '../../types/city';
import type { CityTextures } from '../../utils/textures';
import { BuildingArchitecture } from './BuildingArchitecture';

interface CityBuildingProps {
  building: BuildingData;
  districtColor: string;
  textures: CityTextures;
  isSelected: boolean;
  isHovered: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

export function CityBuilding({
  building,
  districtColor,
  textures,
  isSelected,
  isHovered,
  onSelect,
  onHover,
}: CityBuildingProps) {
  const pointerDownPos = useRef<{ x: number; y: number } | null>(null);
  const [fw, fd] = building.footprint;
  const ringW = fw + 1.1;
  const ringD = fd + 1.1;

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    // Ignore drag-release events from camera orbiting
    if (pointerDownPos.current) {
      const dx = Math.abs(e.clientX - pointerDownPos.current.x);
      const dy = Math.abs(e.clientY - pointerDownPos.current.y);
      if (dx > 6 || dy > 6) return;
    } else if (e.delta > 6) {
      return;
    }
    onSelect(building.id);
  };

  return (
    <group
      name={`building-${building.id}`}
      position={[building.position[0], PAD_Y, building.position[2]]}
      rotation={[0, building.rotationY, 0]}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(building.id);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHover(null);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Grounding soft contact shadow & subtle cast shadow halo */}
      <mesh
        position={[0, 0.015, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={1}
      >
        <planeGeometry args={[fw + 4.4, fd + 4.4]} />
        <meshBasicMaterial
          map={textures.contactShadowMap}
          transparent
          opacity={0.7}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>
      {/* Offset subtle south-west directional shadow footprint for crisp depth on all devices */}
      <mesh
        position={[-Math.min(5.2, building.height * 0.2), 0.01, -Math.min(3.8, building.height * 0.14)]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[fw + 1.4, fd + 1.4]} />
        <meshBasicMaterial
          color="#1b2636"
          transparent
          opacity={0.18}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>

      {/* Architectural stone plinth base with recessed dark AO reveal */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[fw + 0.5, 0.16, fd + 0.5]} />
        <meshStandardMaterial
          color={isSelected ? '#c6d9f5' : '#858e99'}
          roughness={0.86}
          metalness={0.08}
        />
      </mesh>
      <mesh position={[0, 0.175, 0]}>
        <boxGeometry args={[fw + 0.05, 0.05, fd + 0.05]} />
        <meshStandardMaterial color="#374151" roughness={0.88} />
      </mesh>

      {/* Main multi-part procedural architectural assembly */}
      <group position={[0, 0.18, 0]}>
        <BuildingArchitecture
          variant={building.variant}
          textures={textures}
          accentColor={building.accentColor}
          isSelected={isSelected}
          isHovered={isHovered}
        />
      </group>

      {/* Selection / Hover architectural border frame around the building base */}
      {(isSelected || isHovered) && (
        <group position={[0, 0.06, 0]}>
          {/* 4 edge bars forming a crisp architectural highlight frame */}
          <mesh position={[0, 0, ringD / 2]}>
            <boxGeometry args={[ringW + 0.34, 0.14, 0.34]} />
            <meshBasicMaterial color={isSelected ? districtColor : '#60a5fa'} />
          </mesh>
          <mesh position={[0, 0, -ringD / 2]}>
            <boxGeometry args={[ringW + 0.34, 0.14, 0.34]} />
            <meshBasicMaterial color={isSelected ? districtColor : '#60a5fa'} />
          </mesh>
          <mesh position={[ringW / 2, 0, 0]}>
            <boxGeometry args={[0.34, 0.14, ringD]} />
            <meshBasicMaterial color={isSelected ? districtColor : '#60a5fa'} />
          </mesh>
          <mesh position={[-ringW / 2, 0, 0]}>
            <boxGeometry args={[0.34, 0.14, ringD]} />
            <meshBasicMaterial color={isSelected ? districtColor : '#60a5fa'} />
          </mesh>
          {/* Soft tinted ground halo */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
            <planeGeometry args={[ringW, ringD]} />
            <meshBasicMaterial
              color={isSelected ? districtColor : '#93c5fd'}
              transparent
              opacity={isSelected ? 0.24 : 0.12}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {/* Clean floating diamond marker above selected building */}
      {isSelected && (
        <mesh position={[0, building.height + 2.0, 0]} rotation={[0, Math.PI / 4, 0]}>
          <octahedronGeometry args={[0.82, 0]} />
          <meshStandardMaterial
            color={districtColor}
            emissive={districtColor}
            emissiveIntensity={0.55}
            roughness={0.25}
            metalness={0.2}
          />
        </mesh>
      )}
    </group>
  );
}
