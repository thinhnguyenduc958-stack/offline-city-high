import assert from 'node:assert/strict';
import test from 'node:test';
import { NPCS } from '../../data/npcData';
import { INITIAL_PLAYER_STATS } from '../../data/playerData';
import { createInitialQuest, QUEST_LOCATIONS } from '../../data/questData';
import { createInitialNPCState, stepNPCBehavior } from '../npc/NPCBehavior';
import {
  applyRewards,
  evaluateMovementQuestProgress,
  markObjectiveComplete,
} from '../quests/QuestSystem';
import { findNearestInteractable } from './InteractionSystem';
import { getGroundHeightAt, resolvePlayerCollisions } from './WorldCollision';

test('getGroundHeightAt distinguishes road, sidewalk, and lot pad elevations', () => {
  assert.equal(getGroundHeightAt(0, -18), 0.04); // center of road
  assert.equal(getGroundHeightAt(0, -22), 0.14); // sidewalk ring around block
  assert.equal(getGroundHeightAt(0, -36), 0.165); // inside block pad
});

test('resolvePlayerCollisions keeps player outside Business HQ and within world bounds', () => {
  // Attempt to walk straight into the center of biz-hq (-2, -39)
  const hitHq = resolvePlayerCollisions(-2, -39, 0.42);
  assert.equal(hitHq.hit, true);
  assert.ok(
    hitHq.x < -8.3 || hitHq.x > 4.3 || hitHq.z < -44.1 || hitHq.z > -33.9,
    'player must be ejected outside HQ footprint',
  );

  // Clamp far outside city bounds
  const clamped = resolvePlayerCollisions(95, -90, 0.42, undefined, 61);
  assert.equal(clamped.hit, true);
  assert.equal(clamped.x, 61);
  assert.equal(clamped.z, -61);
});

test('resolvePlayerCollisions leaves a walkable bridge gap across the central lake', () => {
  const onBridge = resolvePlayerCollisions(-0.3, -0.5, 0.42);
  assert.equal(onBridge.hit, false);
});

test('stepNPCBehavior patrols waypoints and keeps stationary quest giver still', () => {
  const receptionist = NPCS.find((n) => n.id === 'npc-receptionist')!;
  const recState = createInitialNPCState(receptionist);
  stepNPCBehavior(recState, receptionist, 0.5);
  assert.equal(recState.isMoving, false);
  assert.equal(recState.x, receptionist.waypoints[0][0]);

  const security = NPCS.find((n) => n.id === 'npc-security')!;
  const secState = createInitialNPCState(security);
  secState.waitTimer = 0;
  const startX = secState.x;
  stepNPCBehavior(secState, security, 0.05);
  assert.equal(secState.isMoving, true);
  assert.notEqual(secState.x, startX);
});

test('findNearestInteractable prioritizes quest receptionist over nearby building door', () => {
  const states: Record<string, ReturnType<typeof createInitialNPCState>> = {};
  for (const npc of NPCS) {
    states[npc.id] = createInitialNPCState(npc);
  }
  const nearRec = findNearestInteractable(7.2, -24.8, states);
  assert.ok(nearRec);
  assert.equal(nearRec.kind, 'npc');
  assert.equal(nearRec.npcId, 'npc-receptionist');
});

test('quest progression completes movement objectives and applies reward with level up', () => {
  let quest = createInitialQuest();
  const moved = evaluateMovementQuestProgress(quest, 0.5, -19.2, 12);
  assert.equal(moved.changed, true);
  assert.equal(moved.quest.objectives.find((o) => o.id === 'explore_city')?.completed, true);

  const atDesk = evaluateMovementQuestProgress(
    moved.quest,
    QUEST_LOCATIONS.receptionDesk[0],
    QUEST_LOCATIONS.receptionDesk[2],
    18,
  );
  assert.equal(atDesk.quest.objectives.find((o) => o.id === 'find_hq')?.completed, true);
  assert.equal(atDesk.quest.objectives.find((o) => o.id === 'approach_reception')?.completed, true);

  quest = markObjectiveComplete(atDesk.quest, 'talk_receptionist');
  quest = markObjectiveComplete(quest, 'claim_reward');
  assert.equal(quest.completed, true);

  const rewarded = applyRewards(INITIAL_PLAYER_STATS, quest.rewardMoney, quest.rewardXp);
  assert.equal(rewarded.stats.money, 5500);
  assert.equal(rewarded.leveledUp, true);
  assert.equal(rewarded.stats.level, 2);
});
