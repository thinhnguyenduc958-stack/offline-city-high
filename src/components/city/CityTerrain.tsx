import { useMemo } from 'react';
import * as THREE from 'three';
import {
  BLOCK_SIZE,
  CITY_BLOCKS,
  PAD_Y,
  SIDEWALK_HEIGHT,
  terrainHeightAt,
} from '../../data/layout';
import type { CityTextures } from '../../utils/textures';

interface CityTerrainProps {
  textures: CityTextures;
  onGroundClick: () => void;
}

export function CityTerrain({ textures, onGroundClick }: CityTerrainProps) {
  // Extended terrain plane with gentle rolling hills outside the flat city core
  const terrainGeometry = useMemo(() => {
    const geom = new THREE.PlaneGeometry(520, 520, 84, 84);
    geom.rotateX(-Math.PI / 2);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, terrainHeightAt(x, z));
    }
    geom.computeVertexNormals();
    return geom;
  }, []);

  // Organic central park lake geometry
  const { lakeGeo, lakeRimGeo } = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-6.2, -1.4);
    shape.bezierCurveTo(-6.8, -4.6, -2.5, -5.8, 0.8, -4.8);
    shape.bezierCurveTo(4.2, -3.8, 6.2, -1.2, 5.4, 1.8);
    shape.bezierCurveTo(4.6, 4.4, 0.8, 4.6, -1.8, 3.2);
    shape.bezierCurveTo(-4.8, 1.8, -5.8, 1.2, -6.2, -1.4);

    const water = new THREE.ExtrudeGeometry(shape, {
      depth: 0.14,
      bevelEnabled: false,
      curveSegments: 16,
    });
    water.rotateX(Math.PI / 2);

    const rim = new THREE.Shape();
    rim.moveTo(-6.85, -1.5);
    rim.bezierCurveTo(-7.5, -5.2, -2.7, -6.5, 1.1, -5.4);
    rim.bezierCurveTo(4.9, -4.3, 7.0, -1.4, 6.1, 2.1);
    rim.bezierCurveTo(5.2, 5.0, 1.0, 5.2, -2.1, 3.7);
    rim.bezierCurveTo(-5.3, 2.2, -6.4, 1.5, -6.85, -1.5);
    rim.holes.push(shape);

    const rimGeo = new THREE.ExtrudeGeometry(rim, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.05,
      bevelSegments: 2,
      curveSegments: 16,
    });
    rimGeo.rotateX(Math.PI / 2);

    return { lakeGeo: water, lakeRimGeo: rimGeo };
  }, []);

  return (
    <group name="city-terrain">
      {/* Main rolling terrain */}
      <mesh
        geometry={terrainGeometry}
        receiveShadow
        onClick={(e) => {
          if (e.delta <= 5) {
            e.stopPropagation();
            onGroundClick();
          }
        }}
      >
        <meshStandardMaterial
          map={textures.grassMap}
          color="#ffffff"
          roughness={0.94}
          metalness={0.0}
        />
      </mesh>

      {/* Subtle inner city district lots / plazas sitting on top of sidewalks */}
      {CITY_BLOCKS.map((block) => (
        <mesh
          key={`block-pad-${block.cx}-${block.cz}`}
          position={[block.cx, PAD_Y - 0.015, block.cz]}
          receiveShadow
          onClick={(e) => {
            if (e.delta <= 5) {
              e.stopPropagation();
              onGroundClick();
            }
          }}
        >
          <boxGeometry args={[BLOCK_SIZE - 3.2, 0.05, BLOCK_SIZE - 3.2]} />
          <meshStandardMaterial
            map={block.districtId === 'recreation' ? undefined : textures.concreteMap}
            color={block.tint}
            roughness={block.districtId === 'recreation' ? 0.92 : 0.85}
            metalness={0.0}
          />
        </mesh>
      ))}

      {/* Central Park (Block 0,0) — Lake, paths, wooden bridge, sports court */}
      <group position={[0, PAD_Y, 0]} name="central-park-features">
        {/* Lush deep emerald park turf */}
        <mesh position={[0, 0.01, 0]} receiveShadow>
          <boxGeometry args={[25.4, 0.04, 25.4]} />
          <meshStandardMaterial color="#517d47" roughness={0.94} metalness={0} />
        </mesh>

        {/* Cross walking paths linking all four entrances */}
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <boxGeometry args={[2.2, 0.03, 25.2]} />
          <meshStandardMaterial color="#b9ae9c" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.042, 0]} receiveShadow>
          <boxGeometry args={[25.2, 0.03, 2.2]} />
          <meshStandardMaterial color="#b9ae9c" roughness={0.88} />
        </mesh>
        {/* Central circular promenade around the lake */}
        <mesh position={[-1, 0.044, -0.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <ringGeometry args={[6.4, 8.1, 32]} />
          <meshStandardMaterial
            color="#c3bbae"
            roughness={0.86}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>

        {/* Organic Lake water surface & stone rim */}
        <group position={[-0.8, 0.24, -0.4]}>
          <mesh geometry={lakeRimGeo} receiveShadow castShadow>
            <meshStandardMaterial color="#7d8287" roughness={0.88} />
          </mesh>
          <mesh geometry={lakeGeo} position={[0, -0.08, 0]} receiveShadow>
            <meshPhysicalMaterial
              color="#1e6688"
              roughness={0.14}
              metalness={0.14}
              clearcoat={0.85}
              clearcoatRoughness={0.1}
              transparent
              opacity={0.94}
            />
          </mesh>
          {/* Floating lily pads */}
          {[
            [-3.2, -0.06, -1.8, 0.42],
            [-2.5, -0.06, -1.2, 0.3],
            [2.4, -0.06, 1.5, 0.38],
            [1.6, -0.06, 2.0, 0.28],
            [3.2, -0.06, -1.4, 0.34],
          ].map(([lx, ly, lz, r], idx) => (
            <mesh
              key={`lily-${idx}`}
              position={[lx, ly, lz]}
              rotation={[-Math.PI / 2, 0, idx * 1.1]}
            >
              <circleGeometry args={[r, 12, 0, Math.PI * 1.85]} />
              <meshStandardMaterial color="#386b3a" roughness={0.82} />
            </mesh>
          ))}
        </group>

        {/* Arched Wooden Pedestrian Bridge crossing the lake */}
        <group position={[-0.2, 0.2, -0.5]} rotation={[0, -0.35, 0]}>
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.1, 0.16, 7.2]} />
            <meshStandardMaterial color="#9e6d43" roughness={0.8} />
          </mesh>
          {/* Side railings */}
          {[-0.95, 0.95].map((rx, idx) => (
            <group key={`rail-${idx}`} position={[rx, 0.85, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.1, 0.08, 7.0]} />
                <meshStandardMaterial color="#7c5231" roughness={0.82} />
              </mesh>
              {[-3.0, -1.5, 0, 1.5, 3.0].map((pz) => (
                <mesh key={pz} position={[0, -0.22, pz]} castShadow>
                  <boxGeometry args={[0.1, 0.46, 0.1]} />
                  <meshStandardMaterial color="#6e4729" roughness={0.82} />
                </mesh>
              ))}
            </group>
          ))}
          {/* Bridge approach steps */}
          <mesh position={[0, 0.18, 3.8]} receiveShadow>
            <boxGeometry args={[2.1, 0.18, 0.8]} />
            <meshStandardMaterial color="#b38458" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.18, -3.8]} receiveShadow>
            <boxGeometry args={[2.1, 0.18, 0.8]} />
            <meshStandardMaterial color="#b38458" roughness={0.85} />
          </mesh>
        </group>

        {/* Outdoor Sports Court (Southwest quadrant of Central Park) */}
        <group position={[-6.4, 0.05, 7.8]}>
          {/* Court outer apron */}
          <mesh receiveShadow>
            <boxGeometry args={[9.4, 0.05, 5.8]} />
            <meshStandardMaterial color="#4b7b59" roughness={0.86} />
          </mesh>
          {/* Playing surface */}
          <mesh position={[0, 0.032, 0]} receiveShadow>
            <boxGeometry args={[8.4, 0.02, 4.8]} />
            <meshStandardMaterial color="#2f709c" roughness={0.82} />
          </mesh>
          {/* Center line & circle */}
          <mesh position={[0, 0.048, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.1, 4.6]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 0.048, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.68, 0.78, 24]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
          {/* Hoop posts */}
          {[-4.2, 4.2].map((hx, idx) => (
            <group key={`hoop-${idx}`} position={[hx, 0, 0]}>
              <mesh position={[0, 1.0, 0]} castShadow>
                <cylinderGeometry args={[0.06, 0.07, 2.0, 8]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.4} metalness={0.6} />
              </mesh>
              <mesh position={[hx < 0 ? 0.25 : -0.25, 1.85, 0]} castShadow>
                <boxGeometry args={[0.08, 0.65, 0.95]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.5} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Corporate Plaza Decorative Fountain on the north-west edge of Business HQ */}
        <group position={[-1.5, SIDEWALK_HEIGHT - PAD_Y + 0.05, -28.6]}>
          <mesh receiveShadow castShadow>
            <cylinderGeometry args={[2.1, 2.25, 0.42, 24]} />
            <meshStandardMaterial color="#d2d8e0" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.14, 0]}>
            <cylinderGeometry args={[1.75, 1.75, 0.22, 24]} />
            <meshPhysicalMaterial
              color="#4db3db"
              roughness={0.1}
              metalness={0.05}
              clearcoat={0.8}
            />
          </mesh>
          <mesh position={[0, 0.52, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.38, 0.85, 16]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.96, 0]}>
            <sphereGeometry args={[0.24, 14, 12]} />
            <meshStandardMaterial
              color="#bae6fd"
              emissive="#7dd3fc"
              emissiveIntensity={0.25}
              roughness={0.12}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
