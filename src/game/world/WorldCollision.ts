import { BUILDINGS } from '../../data/buildings';

export interface AABBCollider {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
}

// Re-export fallback helper for building pad checks
const CITY_PAD_Y = 0.165;
const SIDEWALK_Y = 0.14;
const ROAD_Y = 0.04;

export function buildWorldColliders(): AABBCollider[] {
  const colliders: AABBCollider[] = BUILDINGS.map((b) => {
    // Allow player to walk right up to doors/porches without getting stuck far away
    const halfW = b.footprint[0] * 0.49;
    const halfD = b.footprint[1] * 0.49;
    return {
      id: b.id,
      minX: b.position[0] - halfW,
      maxX: b.position[0] + halfW,
      minZ: b.position[2] - halfD,
      maxZ: b.position[2] + halfD,
      height: b.height,
    };
  });

  // Central park lake solid rim approximation (so player stays on paths/bridge or walks around shore)
  colliders.push({
    id: 'central-lake-west',
    minX: -6.4,
    maxX: -1.6,
    minZ: -4.2,
    maxZ: 2.0,
    height: 1.0,
  });
  colliders.push({
    id: 'central-lake-east',
    minX: 0.9,
    maxX: 4.5,
    minZ: -3.2,
    maxZ: 2.6,
    height: 1.0,
  });

  // Corporate plaza fountain
  colliders.push({
    id: 'biz-fountain',
    minX: -3.7,
    maxX: 0.7,
    minZ: -30.7,
    maxZ: -26.5,
    height: 1.2,
  });

  return colliders;
}

export const WORLD_COLLIDERS: AABBCollider[] = buildWorldColliders();

export function getGroundHeightAt(x: number, z: number): number {
  const roadCenters = [-54, -18, 18, 54];
  const onHorizontalRoad = roadCenters.some((rc) => Math.abs(z - rc) <= 3.5);
  const onVerticalRoad = roadCenters.some((rc) => Math.abs(x - rc) <= 3.5);
  if (onHorizontalRoad || onVerticalRoad) {
    return ROAD_Y;
  }
  const blockCenters = [-36, 0, 36];
  const inBlockX = blockCenters.some((bc) => Math.abs(x - bc) <= 12.9);
  const inBlockZ = blockCenters.some((bc) => Math.abs(z - bc) <= 12.9);
  if (inBlockX && inBlockZ) {
    return CITY_PAD_Y;
  }
  const inSidewalkX = blockCenters.some((bc) => Math.abs(x - bc) <= 14.5);
  const inSidewalkZ = blockCenters.some((bc) => Math.abs(z - bc) <= 14.5);
  if (inSidewalkX && inSidewalkZ) {
    return SIDEWALK_Y;
  }
  return 0.02;
}

/**
 * Resolves circle-vs-AABB collision smoothly with sliding along walls
 * and clamps player inside the playable city perimeter.
 */
export function resolvePlayerCollisions(
  x: number,
  z: number,
  radius = 0.42,
  colliders: AABBCollider[] = WORLD_COLLIDERS,
  worldBound = 61,
): { x: number; z: number; hit: boolean } {
  let rx = Math.max(-worldBound, Math.min(worldBound, x));
  let rz = Math.max(-worldBound, Math.min(worldBound, z));
  let hit = rx !== x || rz !== z;

  for (let pass = 0; pass < 2; pass++) {
    for (const c of colliders) {
      const closestX = Math.max(c.minX, Math.min(rx, c.maxX));
      const closestZ = Math.max(c.minZ, Math.min(rz, c.maxZ));
      const dx = rx - closestX;
      const dz = rz - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        hit = true;
        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist;
          rx += (dx / dist) * push;
          rz += (dz / dist) * push;
        } else {
          // Inside collider box — eject along shallowest axis
          const dLeft = Math.abs(rx - c.minX);
          const dRight = Math.abs(c.maxX - rx);
          const dTop = Math.abs(rz - c.minZ);
          const dBottom = Math.abs(c.maxZ - rz);
          const minD = Math.min(dLeft, dRight, dTop, dBottom);
          if (minD === dLeft) rx = c.minX - radius;
          else if (minD === dRight) rx = c.maxX + radius;
          else if (minD === dTop) rz = c.minZ - radius;
          else rz = c.maxZ + radius;
        }
      }
    }
  }

  return { x: rx, z: rz, hit };
}

/**
 * Pulls the third-person camera closer if a solid building lies between
 * the player anchor and the desired camera offset.
 */
export function pullCameraOutOfBuildings(
  anchorX: number,
  anchorY: number,
  anchorZ: number,
  desiredX: number,
  desiredY: number,
  desiredZ: number,
  colliders: AABBCollider[] = WORLD_COLLIDERS,
): [number, number, number] {
  const steps = 10;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const sx = anchorX + (desiredX - anchorX) * t;
    const sy = anchorY + (desiredY - anchorY) * t;
    const sz = anchorZ + (desiredZ - anchorZ) * t;
    for (const c of colliders) {
      if (sy > c.height + 0.5) continue;
      const pad = 0.55;
      if (
        sx >= c.minX - pad &&
        sx <= c.maxX + pad &&
        sz >= c.minZ - pad &&
        sz <= c.maxZ + pad
      ) {
        const safeT = Math.max(0.28, (i - 1) / steps);
        return [
          anchorX + (desiredX - anchorX) * safeT,
          Math.max(1.1, anchorY + (desiredY - anchorY) * safeT),
          anchorZ + (desiredZ - anchorZ) * safeT,
        ];
      }
    }
  }
  return [desiredX, Math.max(1.1, desiredY), desiredZ];
}

export const SHOWROOM_INTERIOR_COLLIDERS: AABBCollider[] = [
  // Reception desk obstacle at origin offset (0, 0, -140)
  { id: 'sr-desk', minX: -1.65, maxX: 2.05, minZ: -137.75, maxZ: -136.75, height: 1.4 },
  // 5 turntable vehicle footprint blockers
  { id: 'sr-car-sedan', minX: -10.3, maxX: -6.1, minZ: -145.0, maxZ: -140.6, height: 1.8 },
  { id: 'sr-car-suv', minX: -4.7, maxX: -0.5, minZ: -146.4, maxZ: -142.0, height: 2.0 },
  { id: 'sr-car-sport', minX: 1.3, maxX: 5.5, minZ: -146.4, maxZ: -142.0, height: 1.6 },
  { id: 'sr-car-luxury', minX: 6.5, maxX: 10.7, minZ: -144.6, maxZ: -140.2, height: 1.8 },
  { id: 'sr-car-ev', minX: -10.3, maxX: -6.1, minZ: -138.6, maxZ: -134.2, height: 1.8 },
];

export function resolveShowroomCollisions(
  x: number,
  z: number,
  radius = 0.42,
): { x: number; z: number; hit: boolean } {
  let rx = Math.max(-12.5, Math.min(12.5, x));
  let rz = Math.max(-148.2, Math.min(-131.5, z));
  let hit = rx !== x || rz !== z;
  const resolved = resolvePlayerCollisions(rx, rz, radius, SHOWROOM_INTERIOR_COLLIDERS, 220);
  return { x: resolved.x, z: resolved.z, hit: hit || resolved.hit };
}

