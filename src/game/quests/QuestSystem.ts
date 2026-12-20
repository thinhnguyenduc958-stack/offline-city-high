import type { PlayerStats } from '../../data/playerData';
import { QUEST_LOCATIONS, type QuestData, type QuestObjectiveId } from '../../data/questData';

export function markObjectiveComplete(
  quest: QuestData,
  objectiveId: QuestObjectiveId,
): QuestData {
  const alreadyDone = quest.objectives.find((o) => o.id === objectiveId)?.completed;
  if (alreadyDone) return quest;

  const objectives = quest.objectives.map((o) =>
    o.id === objectiveId ? { ...o, completed: true } : o,
  );
  const allCompleted = objectives.every((o) => o.completed);
  return {
    ...quest,
    objectives,
    completed: allCompleted,
  };
}

export function evaluateMovementQuestProgress(
  quest: QuestData,
  playerX: number,
  playerZ: number,
  distanceTraveled: number,
): { quest: QuestData; changed: boolean } {
  if (quest.completed) {
    return { quest, changed: false };
  }

  let updated = quest;
  if (distanceTraveled >= QUEST_LOCATIONS.exploreDistanceMeters) {
    updated = markObjectiveComplete(updated, 'explore_city');
  }

  const distHq = Math.hypot(
    playerX - QUEST_LOCATIONS.hqPlaza[0],
    playerZ - QUEST_LOCATIONS.hqPlaza[2],
  );
  if (distHq <= QUEST_LOCATIONS.hqPlazaRadius) {
    updated = markObjectiveComplete(updated, 'explore_city');
    updated = markObjectiveComplete(updated, 'find_hq');
  }

  const distReception = Math.hypot(
    playerX - QUEST_LOCATIONS.receptionDesk[0],
    playerZ - QUEST_LOCATIONS.receptionDesk[2],
  );
  if (distReception <= QUEST_LOCATIONS.receptionRadius) {
    updated = markObjectiveComplete(updated, 'explore_city');
    updated = markObjectiveComplete(updated, 'find_hq');
    updated = markObjectiveComplete(updated, 'approach_reception');
  }

  return { quest: updated, changed: updated !== quest };
}

export function applyRewards(
  stats: PlayerStats,
  moneyGain: number,
  xpGain: number,
): { stats: PlayerStats; leveledUp: boolean } {
  let nextLevel = stats.level;
  let nextXp = stats.xp + xpGain;
  let nextXpToNext = stats.xpToNext;
  let leveledUp = false;

  while (nextXp >= nextXpToNext) {
    nextXp -= nextXpToNext;
    nextLevel += 1;
    nextXpToNext = Math.round(nextXpToNext * 1.4);
    leveledUp = true;
  }

  return {
    leveledUp,
    stats: {
      ...stats,
      level: nextLevel,
      xp: nextXp,
      xpToNext: nextXpToNext,
      money: stats.money + moneyGain,
    },
  };
}
