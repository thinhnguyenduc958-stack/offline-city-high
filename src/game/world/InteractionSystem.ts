import { BUILDINGS } from '../../data/buildings';
import { NPCS } from '../../data/npcData';
import type { NPCRuntimeState } from '../npc/NPCBehavior';

import { CITY_LOCATIONS, COLLECTIBLES_CATALOG } from '../data/sandboxData';
import type { TrafficVehicleState } from '../types/sandboxTypes';

export type InteractableKind =
  | 'npc'
  | 'building'
  | 'park'
  | 'showroom_enter'
  | 'showroom_exit'
  | 'showroom_npc'
  | 'showroom_kiosk'
  | 'showroom_car'
  | 'traffic_vehicle'
  | 'city_location'
  | 'collectible';

export interface InteractableTarget {
  id: string;
  kind: InteractableKind;
  name: string;
  promptLabel: string;
  x: number;
  z: number;
  radius: number;
  buildingId?: string;
  npcId?: string;
  vehicleId?: string;
  trafficId?: string;
  locationId?: string;
  collectibleId?: string;
  description?: string;
}

export function buildStaticInteractables(): InteractableTarget[] {
  const items: InteractableTarget[] = BUILDINGS.map((b) => {
    if (b.id === 'auto_dealership_01') {
      // North boulevard glass entrance facing Z=18
      return {
        id: 'interact-auto-dealership-enter',
        kind: 'showroom_enter' as const,
        name: b.name,
        promptLabel: 'Vào bên trong Auto Showroom',
        x: b.position[0],
        z: b.position[2] - b.footprint[1] / 2 - 1.3,
        radius: 5.0,
        buildingId: b.id,
        description: b.description,
      };
    }
    const entranceZ = b.position[2] + b.footprint[1] / 2 + 1.4;
    const isPark = b.districtId === 'recreation';
    return {
      id: `interact-${b.id}`,
      kind: isPark ? 'park' : 'building',
      name: b.name,
      promptLabel: isPark ? `Khám phá ${b.name}` : `Xem thông tin ${b.name}`,
      x: b.position[0],
      z: entranceZ,
      radius: isPark ? 5.2 : 4.6,
      buildingId: b.id,
      description: b.description,
    };
  });
  return items;
}

export const STATIC_INTERACTABLES: InteractableTarget[] = buildStaticInteractables();

/**
 * Finds the closest interactive NPC or building entrance within interaction distance.
 * Prioritizes NPCs slightly over buildings so talking to the receptionist feels effortless.
 */
export function findNearestInteractable(
  playerX: number,
  playerZ: number,
  npcStates: Record<string, NPCRuntimeState>,
): InteractableTarget | null {
  let best: InteractableTarget | null = null;
  let bestScore = Infinity;

  // Check NPCs first with slight priority bonus
  for (const npc of NPCS) {
    const st = npcStates[npc.id];
    const nx = st ? st.x : npc.waypoints[0][0];
    const nz = st ? st.z : npc.waypoints[0][1];
    const dist = Math.hypot(playerX - nx, playerZ - nz);
    const isSales = npc.id === 'npc-showroom-sales';
    const radius = npc.isQuestGiver || isSales ? 4.4 : 3.8;
    if (dist <= radius) {
      const score = dist - 1.2; // prioritize NPCs over nearby building doors
      if (score < bestScore) {
        bestScore = score;
        best = {
          id: `interact-${npc.id}`,
          kind: isSales ? 'showroom_npc' : 'npc',
          name: npc.name,
          promptLabel: isSales ? 'Tương tác' : `Trò chuyện với ${npc.name}`,
          x: nx,
          z: nz,
          radius,
          npcId: npc.id,
        };
      }
    }
  }

  // Check building & park entrances
  for (const item of STATIC_INTERACTABLES) {
    const dist = Math.hypot(playerX - item.x, playerZ - item.z);
    if (dist <= item.radius && dist < bestScore) {
      bestScore = dist;
      best = item;
    }
  }

  return best;
}

export function findNearestSandboxInteractable(
  playerX: number,
  playerZ: number,
  trafficVehicles: TrafficVehicleState[],
  collectiblesFound: string[],
): InteractableTarget | null {
  let best: InteractableTarget | null = null;
  let bestScore = Infinity;

  for (const col of COLLECTIBLES_CATALOG) {
    if (collectiblesFound.includes(col.id)) continue;
    const d = Math.hypot(playerX - col.x, playerZ - col.z);
    if (d <= 3.0 && d - 2.0 < bestScore) {
      bestScore = d - 2.0;
      best = {
        id: `col-${col.id}`,
        kind: 'collectible',
        name: col.label,
        promptLabel: `Thu thập ${col.label}`,
        x: col.x,
        z: col.z,
        radius: 3.0,
        collectibleId: col.id,
      };
    }
  }

  for (const tv of trafficVehicles) {
    const d = Math.hypot(playerX - tv.x, playerZ - tv.z);
    if (d <= 4.4 && d - 1.1 < bestScore) {
      bestScore = d - 1.1;
      best = {
        id: `traf-${tv.id}`,
        kind: 'traffic_vehicle',
        name: tv.name,
        promptLabel: tv.isProtected
          ? `${tv.name} (Đã khóa)`
          : `Chiếm xe · ${tv.name}`,
        x: tv.x,
        z: tv.z,
        radius: 4.4,
        trafficId: tv.id,
        vehicleId: tv.vehicleId,
      };
    }
  }

  for (const loc of CITY_LOCATIONS) {
    if (loc.id === 'auto_dealership_01') continue;
    const d = Math.hypot(playerX - loc.x, playerZ - loc.z);
    if (d <= 4.6 && d < bestScore) {
      bestScore = d;
      best = {
        id: `loc-${loc.id}`,
        kind: 'city_location',
        name: loc.name,
        promptLabel: `Dịch vụ · ${loc.name}`,
        x: loc.x,
        z: loc.z,
        radius: 4.6,
        locationId: loc.id,
      };
    }
  }

  return best;
}

const SHOWROOM_CAR_SPOTS = [
  { id: 'veh-exec-sedan', name: 'Meridian Executive Sedan', x: -8.2, z: -142.8 },
  { id: 'veh-utility-suv', name: 'Atlas Urban SUV', x: -2.6, z: -144.2 },
  { id: 'veh-sport-coupe', name: 'Nova GT Coupe', x: 3.4, z: -144.2 },
  { id: 'veh-apex-luxury', name: 'Aurelia S9 Luxury', x: 8.6, z: -142.4 },
  { id: 'veh-compact-ev', name: 'Skyline Eco EV', x: -8.2, z: -136.4 },
];

export function findNearestShowroomInteractable(
  playerX: number,
  playerZ: number,
): InteractableTarget | null {
  const candidates: InteractableTarget[] = [
    {
      id: 'sr-npc',
      kind: 'showroom_npc',
      name: 'Nhân viên showroom',
      promptLabel: 'Tương tác',
      x: 0.2,
      z: -136.8,
      radius: 4.0,
      npcId: 'npc-showroom-sales',
    },
    {
      id: 'sr-kiosk',
      kind: 'showroom_kiosk',
      name: 'Màn hình thông tin xe',
      promptLabel: 'Xem danh sách & bảng giá xe',
      x: 5.2,
      z: -137.2,
      radius: 3.6,
    },
    {
      id: 'sr-exit',
      kind: 'showroom_exit',
      name: 'Cửa ra thành phố',
      promptLabel: 'Ra ngoài Auto Showroom',
      x: 0,
      z: -132.0,
      radius: 3.6,
    },
    ...SHOWROOM_CAR_SPOTS.map((c) => ({
      id: `sr-car-${c.id}`,
      kind: 'showroom_car' as const,
      name: c.name,
      promptLabel: `Xem mẫu xe ${c.name}`,
      x: c.x,
      z: c.z,
      radius: 4.3,
      vehicleId: c.id,
    })),
  ];

  let best: InteractableTarget | null = null;
  let bestDist = Infinity;
  for (const c of candidates) {
    const dist = Math.hypot(playerX - c.x, playerZ - c.z);
    if (dist <= c.radius && dist < bestDist) {
      bestDist = dist;
      best = c;
    }
  }
  return best;
}
