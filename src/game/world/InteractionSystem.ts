import { BUILDINGS } from '../../data/buildings';
import { NPCS } from '../../data/npcData';
import type { NPCRuntimeState } from '../npc/NPCBehavior';

export type InteractableKind = 'npc' | 'building' | 'park';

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
  description?: string;
}

export function buildStaticInteractables(): InteractableTarget[] {
  const items: InteractableTarget[] = BUILDINGS.map((b) => {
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
    const radius = npc.isQuestGiver ? 4.4 : 3.8;
    if (dist <= radius) {
      const score = dist - 1.2; // prioritize NPCs over nearby building doors
      if (score < bestScore) {
        bestScore = score;
        best = {
          id: `interact-${npc.id}`,
          kind: 'npc',
          name: npc.name,
          promptLabel: `Trò chuyện với ${npc.name}`,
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
