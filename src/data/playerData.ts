export interface PlayerStats {
  name: string;
  level: number;
  xp: number;
  xpToNext: number;
  money: number;
  health: number;
  energy: number;
  hunger: number;
}

export const INITIAL_PLAYER_STATS: PlayerStats = {
  name: 'Người chơi',
  level: 1,
  xp: 0,
  xpToNext: 100,
  money: 5000,
  health: 100,
  energy: 100,
  hunger: 100,
};

/**
 * Spawn on the wide North Central boulevard looking north directly toward
 * the Business HQ skyscraper, fountain, and Reception Pavilion.
 */
export const PLAYER_SPAWN_POSITION: [number, number, number] = [0.5, 0.08, -19.2];
export const PLAYER_SPAWN_YAW = 0; // faces -Z (North toward HQ)

export const PLAYER_PHYSICS = {
  radius: 0.42,
  height: 1.78,
  walkSpeed: 6.2,
  sprintSpeed: 10.6,
  acceleration: 18,
  deceleration: 16,
  jumpVelocity: 7.4,
  gravity: 19.5,
  worldBound: 61,
} as const;
