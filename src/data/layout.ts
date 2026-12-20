/**
 * Shared spatial layout constants for the coherent 3x3 city block grid.
 * Road centerlines sit at -54, -18, 18, 54 (36m spacing).
 * Each block between road edges is 29m x 29m (with 1.8m sidewalks around it).
 */

export const ROAD_COORDS = [-54, -18, 18, 54] as const;
export const ROAD_WIDTH = 7.0;
export const ROAD_HALF = ROAD_WIDTH / 2;
export const ROAD_EXTENT = 54 + ROAD_HALF + 8; // extends slightly past outer intersections

export const BLOCK_CENTERS = [-36, 0, 36] as const;
export const BLOCK_SIZE = 29; // clear gap between adjacent 7m roads (36 - 7)
export const SIDEWALK_HEIGHT = 0.14;
export const ROAD_SURFACE_Y = 0.04;
export const MARKING_Y = 0.065;
export const PAD_Y = 0.165;

export interface BlockLotConfig {
  cx: number;
  cz: number;
  districtId: 'business' | 'technology' | 'commercial' | 'residential' | 'recreation';
  tint: string;
}

export const CITY_BLOCKS: BlockLotConfig[] = [
  // Row Z = -36 (North)
  { cx: -36, cz: -36, districtId: 'business', tint: '#9aa4b0' },
  { cx: 0, cz: -36, districtId: 'business', tint: '#919ca8' },
  { cx: 36, cz: -36, districtId: 'technology', tint: '#8e9ea8' },
  // Row Z = 0 (Center)
  { cx: -36, cz: 0, districtId: 'commercial', tint: '#c3bbae' },
  { cx: 0, cz: 0, districtId: 'recreation', tint: '#5a844f' },
  { cx: 36, cz: 0, districtId: 'technology', tint: '#8a9aa5' },
  // Row Z = 36 (South)
  { cx: -36, cz: 36, districtId: 'commercial', tint: '#bab1a3' },
  { cx: 0, cz: 36, districtId: 'residential', tint: '#a8b0a1' },
  { cx: 36, cz: 36, districtId: 'residential', tint: '#9ea899' },
];

export interface ParkingLotConfig {
  id: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  slots: number;
  orientation: 'row-x' | 'row-z';
  parkedIndices: number[];
}

export const PARKING_LOTS: ParkingLotConfig[] = [
  // Business HQ Plaza parking (south-west of HQ, clear of fountain at x=-1.5)
  {
    id: 'park-biz',
    x: -9.4,
    z: -27.2,
    width: 8.6,
    depth: 5.2,
    slots: 4,
    orientation: 'row-x',
    parkedIndices: [0, 2],
  },
  // Commercial Mall parking (south edge of mall block)
  {
    id: 'park-mall',
    x: -36,
    z: 8.6,
    width: 18.4,
    depth: 5.4,
    slots: 7,
    orientation: 'row-x',
    parkedIndices: [0, 1, 3, 5, 6],
  },
  // Technology AI Center EV parking (south edge of AI block)
  {
    id: 'park-tech',
    x: 36,
    z: -26.2,
    width: 13.8,
    depth: 5.2,
    slots: 5,
    orientation: 'row-x',
    parkedIndices: [1, 3, 4],
  },
  // Residential parking (north edge of residential block (-36? no, z=26))
  {
    id: 'park-res',
    x: 0.4,
    z: 25.8,
    width: 13.2,
    depth: 5.2,
    slots: 5,
    orientation: 'row-x',
    parkedIndices: [0, 2, 3],
  },
];

/**
 * Deterministic terrain height outside the flat urban core.
 * Ensures the inner city stays completely flat (y = 0) while outer meadows
 * rise into gentle rolling hills fading into horizon fog.
 */
export function terrainHeightAt(x: number, z: number): number {
  const maxAbs = Math.max(Math.abs(x), Math.abs(z));
  const flatBoundary = 66;
  if (maxAbs <= flatBoundary) return 0;

  const t = Math.min(1, (maxAbs - flatBoundary) / 70);
  const smooth = t * t * (3 - 2 * t);
  const hills =
    Math.sin(x * 0.028) * Math.cos(z * 0.024) * 5.2 +
    Math.sin(x * 0.015 + z * 0.019) * 4.5 +
    Math.cos((x - z) * 0.04) * 1.8 +
    2.4;
  return Math.max(0, hills * smooth);
}
