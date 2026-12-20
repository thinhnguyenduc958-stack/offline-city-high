import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CITY_LOCATIONS,
  COLLECTIBLES_CATALOG,
  CRIMINAL_MISSIONS,
  INITIAL_POLICE_UNITS,
  INITIAL_TRAFFIC_VEHICLES,
  STREET_RACES,
} from '../data/sandboxData.ts';
import {
  addWantedHeat,
  calculateJailFine,
  canStealVehicle,
  computeFactionLevel,
  computeWantedLevelFromHeat,
  createInitialWantedState,
  getTheftDuration,
  stepArrestMeter,
  stepPoliceUnitAI,
  stepRaceOpponents,
  stepWantedSystem,
} from './SandboxSystem.ts';
import { isValidSaveV2 } from './SaveSystem.ts';
import type { ActiveActivityState } from '../types/sandboxTypes.ts';

test('vehicle theft durations and restrictions respect category and protection', () => {
  assert.equal(getTheftDuration('ev'), 1.3);
  assert.equal(getTheftDuration('sedan'), 1.8);
  assert.equal(getTheftDuration('suv'), 2.1);
  assert.equal(getTheftDuration('sport'), 2.4);
  assert.equal(getTheftDuration('luxury'), 2.8);

  const sedan = INITIAL_TRAFFIC_VEHICLES.find((v) => v.id === 'traf-sedan-biz');
  const vip = INITIAL_TRAFFIC_VEHICLES.find((v) => v.id === 'traf-protected-vip');
  const cop = INITIAL_TRAFFIC_VEHICLES.find((v) => v.id === 'traf-police-hq');

  assert.ok(sedan && vip && cop);
  assert.equal(canStealVehicle(sedan).allowed, true);
  assert.equal(canStealVehicle(vip).allowed, false);
  assert.equal(canStealVehicle(cop).allowed, false);
});

test('wanted level ladder and LOS search timer decay work accurately', () => {
  assert.equal(computeWantedLevelFromHeat(0), 0);
  assert.equal(computeWantedLevelFromHeat(39), 0);
  assert.equal(computeWantedLevelFromHeat(40), 1);
  assert.equal(computeWantedLevelFromHeat(110), 2);
  assert.equal(computeWantedLevelFromHeat(200), 3);
  assert.equal(computeWantedLevelFromHeat(300), 4);
  assert.equal(computeWantedLevelFromHeat(400), 5);
  assert.equal(computeWantedLevelFromHeat(999), 5);

  const init = createInitialWantedState();
  const w1 = addWantedHeat(init, 120, 'Test theft', 10, 10);
  assert.equal(w1.level, 2);
  assert.equal(w1.isSpotted, true);
  assert.equal(w1.offensesCount, 1);

  // Stay spotted keeps timer refreshed
  const spotted = stepWantedSystem(w1, 12, 12, true, 2);
  assert.equal(spotted.isSpotted, true);
  assert.equal(spotted.lastKnownX, 12);

  // Escape LOS drains searchTimer then drains heat back to 0
  let hidden = stepWantedSystem(spotted, 50, 50, false, 25);
  assert.equal(hidden.isSpotted, false);
  assert.ok(hidden.searchTimer === 0);
  hidden = stepWantedSystem(hidden, 50, 50, false, 10);
  assert.equal(hidden.level, 0);
  assert.equal(hidden.heat, 0);
});

test('police AI transitions patrol -> pursue -> search -> return without teleporting', () => {
  const unit = { ...INITIAL_POLICE_UNITS[0], patrolRoute: INITIAL_POLICE_UNITS[0].patrolRoute.map((wp) => [wp[0], wp[1]] as [number, number]) };
  const calmWanted = createInitialWantedState();
  const patrolRes = stepPoliceUnitAI(unit, -40, -40, calmWanted, 0.5);
  assert.equal(patrolRes.unit.aiState, 'patrol');
  assert.equal(patrolRes.seesPlayer, false);
  assert.ok(Math.hypot(patrolRes.unit.x - unit.x, patrolRes.unit.z - unit.z) < 5);

  const hotWanted = addWantedHeat(calmWanted, 150, 'Chase', unit.x + 8, unit.z);
  const pursueRes = stepPoliceUnitAI(unit, unit.x + 8, unit.z, hotWanted, 0.2);
  assert.equal(pursueRes.seesPlayer, true);
  assert.equal(pursueRes.unit.aiState, 'pursue');

  const searchWanted = { ...hotWanted, lastKnownX: unit.x + 2, lastKnownZ: unit.z };
  const searchRes = stepPoliceUnitAI(pursueRes.unit, unit.x + 55, unit.z + 55, searchWanted, 0.2);
  assert.equal(searchRes.seesPlayer, false);
  assert.equal(searchRes.unit.aiState, 'search');

  const returnRes = stepPoliceUnitAI(searchRes.unit, unit.x, unit.z, calmWanted, 0.2);
  assert.equal(returnRes.unit.aiState, 'return');
});

test('arrest meter fills when cops stay close while slow and jail fine includes stolen surcharge', () => {
  const unit = { ...INITIAL_POLICE_UNITS[0] };
  const hot = addWantedHeat(createInitialWantedState(), 120, 'Test', unit.x, unit.z);
  let cur = hot;
  let busted = false;
  for (let i = 0; i < 8; i++) {
    const r = stepArrestMeter(cur, [unit], unit.x + 1, unit.z, 0.5, 0.4);
    cur = { ...cur, arrestProgress: r.arrestProgress };
    if (r.busted) {
      busted = true;
      break;
    }
  }
  assert.equal(busted, true);
  assert.equal(calculateJailFine(2, false), 360);
  assert.equal(calculateJailFine(2, true), 580);
});

test('race AI opponents advance and rank updates accurately', () => {
  const def = STREET_RACES[0];
  const act: ActiveActivityState = {
    kind: 'race',
    defId: def.id,
    title: def.title,
    stage: 'active',
    countdownSec: 0,
    elapsedSec: 0,
    timeLimitSec: def.timeLimitSec,
    checkpointIdx: 1,
    totalCheckpoints: def.checkpoints.length,
    targetX: def.checkpoints[1][0],
    targetZ: def.checkpoints[1][1],
    targetLabel: 'Trạm 1',
    rewardMoney: def.rewardMoney,
    rewardXp: def.rewardXp,
    raceRank: 1,
    opponents: def.opponents.map((o) => ({
      name: o.name,
      color: o.color,
      category: o.category,
      x: def.checkpoints[0][0],
      z: def.checkpoints[0][1],
      yaw: 0,
      cpIdx: 1,
      speed: o.speed,
      finished: false,
    })),
  };

  // Player right at checkpoint 1 leads
  const lead = stepRaceOpponents(act, def.checkpoints, def.checkpoints[1][0], def.checkpoints[1][1], 0.5);
  assert.equal(lead.raceRank, 1);
  assert.ok(lead.opponents && lead.opponents[0].x !== def.checkpoints[0][0]);

  // Player far behind checkpoint 0 falls to 3rd place
  const behind = stepRaceOpponents(lead, def.checkpoints, 100, 100, 0.5);
  assert.equal(behind.raceRank, 3);
});

test('faction levels, 12 unique city locations, collectibles, and V2->V3 save validation', () => {
  assert.equal(computeFactionLevel(0).level, 1);
  assert.equal(computeFactionLevel(100).level, 2);
  assert.equal(computeFactionLevel(250).level, 3);
  assert.equal(computeFactionLevel(500).level, 5);
  assert.equal(computeFactionLevel(500).progressPct, 100);

  assert.equal(CITY_LOCATIONS.length, 12);
  assert.equal(new Set(CITY_LOCATIONS.map((l) => l.id)).size, 12);
  assert.equal(COLLECTIBLES_CATALOG.length, 8);
  assert.equal(CRIMINAL_MISSIONS.length, 5);

  const baseSave = {
    savedAt: '2026-01-01T00:00:00.000Z',
    player: { x: 0, y: 0, z: 0, yaw: 0, distanceTraveled: 0 },
    stats: { name: 'Tester', level: 1, money: 5000, xp: 0, xpToNext: 100, health: 100, energy: 100, hunger: 100 },
    quests: [],
  };
  assert.equal(isValidSaveV2({ ...baseSave, version: 2 }), true);
  assert.equal(isValidSaveV2({ ...baseSave, version: 3, wanted: createInitialWantedState() }), true);
  assert.equal(isValidSaveV2({ ...baseSave, version: 99 }), false);
});
