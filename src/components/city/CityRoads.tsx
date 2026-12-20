import { useMemo } from 'react';
import {
  BLOCK_SIZE,
  CITY_BLOCKS,
  MARKING_Y,
  PARKING_LOTS,
  ROAD_COORDS,
  ROAD_EXTENT,
  ROAD_HALF,
  ROAD_SURFACE_Y,
  ROAD_WIDTH,
  SIDEWALK_HEIGHT,
} from '../../data/layout';
import type { CityTextures } from '../../utils/textures';

interface CityRoadsProps {
  textures: CityTextures;
}

export function CityRoads({ textures }: CityRoadsProps) {
  const fullRoadLength = ROAD_EXTENT * 2;

  // Compute dashed lane markings between intersections
  const laneDashes = useMemo(() => {
    const dashes: Array<{ x: number; z: number; rotY: number; key: string }> = [];
    const intervals = [
      [-54, -18],
      [-18, 18],
      [18, 54],
    ];
    for (const r of ROAD_COORDS) {
      for (const [start, end] of intervals) {
        const innerStart = start + ROAD_HALF + 2.6;
        const innerEnd = end - ROAD_HALF - 2.6;
        for (let pos = innerStart; pos <= innerEnd; pos += 3.2) {
          // Along X road at z = r
          dashes.push({ x: pos, z: r, rotY: 0, key: `hx-${r}-${pos.toFixed(1)}` });
          // Along Z road at x = r
          dashes.push({ x: r, z: pos, rotY: Math.PI / 2, key: `vz-${r}-${pos.toFixed(1)}` });
        }
      }
    }
    return dashes;
  }, []);

  // Zebra pedestrian crossings at all 16 intersections
  const crosswalkStripes = useMemo(() => {
    const stripes: Array<{ x: number; z: number; w: number; d: number; key: string }> = [];
    for (const rx of ROAD_COORDS) {
      for (const rz of ROAD_COORDS) {
        const offset = ROAD_HALF + 1.15;
        for (let s = -2.4; s <= 2.45; s += 0.96) {
          // North & South crossings across vertical road
          if (rz > -54) {
            stripes.push({
              x: rx + s,
              z: rz - offset,
              w: 0.44,
              d: 1.55,
              key: `cw-n-${rx}-${rz}-${s.toFixed(1)}`,
            });
          }
          if (rz < 54) {
            stripes.push({
              x: rx + s,
              z: rz + offset,
              w: 0.44,
              d: 1.55,
              key: `cw-s-${rx}-${rz}-${s.toFixed(1)}`,
            });
          }
          // West & East crossings across horizontal road
          if (rx > -54) {
            stripes.push({
              x: rx - offset,
              z: rz + s,
              w: 1.55,
              d: 0.44,
              key: `cw-w-${rx}-${rz}-${s.toFixed(1)}`,
            });
          }
          if (rx < 54) {
            stripes.push({
              x: rx + offset,
              z: rz + s,
              w: 1.55,
              d: 0.44,
              key: `cw-e-${rx}-${rz}-${s.toFixed(1)}`,
            });
          }
        }
      }
    }
    return stripes;
  }, []);

  return (
    <group name="city-roads-and-sidewalks">
      {/* Horizontal (East-West) Asphalt Roads */}
      {ROAD_COORDS.map((rz) => (
        <mesh
          key={`road-h-${rz}`}
          position={[0, ROAD_SURFACE_Y, rz]}
          receiveShadow
        >
          <boxGeometry args={[fullRoadLength, 0.06, ROAD_WIDTH]} />
          <meshStandardMaterial
            map={textures.asphaltMap}
            color="#d0d6df"
            roughness={0.92}
            metalness={0.05}
          />
        </mesh>
      ))}

      {/* Vertical (North-South) Asphalt Roads */}
      {ROAD_COORDS.map((rx) => (
        <mesh
          key={`road-v-${rx}`}
          position={[rx, ROAD_SURFACE_Y + 0.004, 0]}
          receiveShadow
        >
          <boxGeometry args={[ROAD_WIDTH, 0.06, fullRoadLength]} />
          <meshStandardMaterial
            map={textures.asphaltMap}
            color="#d0d6df"
            roughness={0.92}
            metalness={0.05}
          />
        </mesh>
      ))}

      {/* Raised Sidewalk Curbs around every block */}
      {CITY_BLOCKS.map((block) => (
        <mesh
          key={`sidewalk-${block.cx}-${block.cz}`}
          position={[block.cx, SIDEWALK_HEIGHT / 2, block.cz]}
          receiveShadow
        >
          <boxGeometry args={[BLOCK_SIZE, SIDEWALK_HEIGHT, BLOCK_SIZE]} />
          <meshStandardMaterial color="#8b949e" roughness={0.88} metalness={0.02} />
        </mesh>
      ))}

      {/* Dashed Center Lane Markings */}
      {laneDashes.map((d) => (
        <mesh
          key={d.key}
          position={[d.x, MARKING_Y + 0.012, d.z]}
          rotation={[-Math.PI / 2, 0, d.rotY]}
        >
          <planeGeometry args={[1.65, 0.16]} />
          <meshBasicMaterial
            color="#cbd5e1"
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>
      ))}

      {/* Zebra Pedestrian Crossings */}
      {crosswalkStripes.map((s) => (
        <mesh
          key={s.key}
          position={[s.x, MARKING_Y + 0.014, s.z]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[s.w, s.d]} />
          <meshBasicMaterial
            color="#dde3ea"
            polygonOffset
            polygonOffsetFactor={-2}
          />
        </mesh>
      ))}

      {/* Dedicated Asphalt Parking Lots with painted stalls */}
      {PARKING_LOTS.map((lot) => {
        const slotWidth = lot.width / lot.slots;
        return (
          <group key={lot.id} position={[lot.x, SIDEWALK_HEIGHT + 0.032, lot.z]}>
            <mesh receiveShadow>
              <boxGeometry args={[lot.width, 0.03, lot.depth]} />
              <meshStandardMaterial color="#38404d" roughness={0.94} />
            </mesh>
            {/* Curb edge */}
            <mesh position={[0, 0.025, -lot.depth / 2 + 0.12]}>
              <boxGeometry args={[lot.width, 0.05, 0.22]} />
              <meshStandardMaterial color="#8c95a1" roughness={0.84} />
            </mesh>
            {/* Stall dividers */}
            {Array.from({ length: lot.slots + 1 }).map((_, idx) => {
              const sx = -lot.width / 2 + idx * slotWidth;
              return (
                <mesh
                  key={`${lot.id}-line-${idx}`}
                  position={[sx, 0.02, 0]}
                  rotation={[-Math.PI / 2, 0, 0]}
                >
                  <planeGeometry args={[0.1, lot.depth - 0.5]} />
                  <meshBasicMaterial color="#cbd5e1" />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
}
