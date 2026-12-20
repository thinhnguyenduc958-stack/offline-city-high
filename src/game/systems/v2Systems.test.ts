import assert from 'node:assert/strict';
import test from 'node:test';
import { buildDialogueTree, createInitialQuestsV2 } from '../data/questsDialogueData';
import { VEHICLES_CATALOG } from '../data/worldCatalogData';
import { computeGameplayModifiers, getNpcScheduleHint } from './ProgressionSystem';
import { isValidSaveV2 } from './SaveSystem';
import { stepVehiclePhysics, type VehiclePhysicsState } from './VehicleSystem';
import { computeEnvironmentLighting, pickNextWeather } from './WeatherDayNightSystem';

test('stepVehiclePhysics accelerates, burns fuel, brakes to a stop, and turns', () => {
  const spec = VEHICLES_CATALOG[0];
  const state: VehiclePhysicsState = {
    x: 18,
    y: 0.04,
    z: 36,
    yaw: 0,
    speed: 0,
    steerAngle: 0,
    fuel: spec.fuelCapacity,
    condition: 100,
  };

  for (let i = 0; i < 40; i++) {
    stepVehiclePhysics(state, spec, { throttle: 1, steer: 0.4, brake: false }, 0.05);
  }
  assert.ok(state.speed > 4, 'vehicle should accelerate with throttle');
  assert.ok(state.fuel < spec.fuelCapacity, 'vehicle should burn fuel while accelerating');
  assert.ok(state.yaw < 0, 'positive right steer should turn yaw negative');

  for (let i = 0; i < 40; i++) {
    stepVehiclePhysics(state, spec, { throttle: 0, steer: 0, brake: true }, 0.05);
  }
  assert.equal(state.speed, 0, 'braking should bring vehicle to a complete stop');
});

test('stepVehiclePhysics applies collision damage at high speed into world boundary', () => {
  const spec = VEHICLES_CATALOG[0];
  const state: VehiclePhysicsState = {
    x: 0,
    y: 0,
    z: -59.5,
    yaw: 0,
    speed: 14,
    steerAngle: 0,
    fuel: spec.fuelCapacity,
    condition: 100,
  };
  const result = stepVehiclePhysics(state, spec, { throttle: 1, steer: 0, brake: false }, 0.05);
  assert.equal(result.hitWall, true);
  assert.ok(result.speedDeltaDamage > 0);
  assert.ok(state.condition < 100);
});

test('computeEnvironmentLighting distinguishes noon, dusk, night, and rain', () => {
  const noon = computeEnvironmentLighting(12 * 60, 'clear');
  const night = computeEnvironmentLighting(2 * 60, 'clear');
  const rainNoon = computeEnvironmentLighting(12 * 60, 'rain');
  const dusk = computeEnvironmentLighting(18 * 60, 'clear');

  assert.equal(noon.nightFactor, 0);
  assert.equal(night.nightFactor, 1);
  assert.ok(noon.sunIntensity > night.sunIntensity * 3);
  assert.ok(rainNoon.sunIntensity < noon.sunIntensity);
  assert.ok(dusk.sunElevation < 0.25 && dusk.sunElevation > -0.25);
  assert.equal(pickNextWeather('clear', 0.1), 'clear');
  assert.equal(pickNextWeather('clear', 0.95), 'rain');
});

test('computeGameplayModifiers stacks skills and equipped gear bonuses', () => {
  const mods = computeGameplayModifiers(
    {
      communication: 2,
      business: 3,
      technology: 2,
      driving: 2,
      lifestyle: 1,
      pointsAvailable: 0,
    },
    { outfit: 'outfit-exec-charcoal', accessory: 'acc-watch' },
  );
  assert.ok(mods.salaryMultiplier > 1.24, 'business skill + exec outfit should boost salary');
  assert.ok(mods.xpMultiplier >= 1.2, 'technology skill should boost XP');
  assert.ok(mods.shopDiscountMultiplier < 0.9, 'communication skill should reduce shop prices');
  assert.ok(mods.vehicleSpeedMultiplier > 1.15, 'driving skill should boost vehicle speed');
  assert.ok(mods.fuelEfficiencyMultiplier < 0.9, 'driving skill should improve fuel efficiency');
  assert.match(getNpcScheduleHint('Khu Thương Mại', 10), /làm việc/);
  assert.match(getNpcScheduleHint('Khu Thương Mại', 23), /nghỉ ngơi/);
});

test('isValidSaveV2 validates legitimate save payloads and rejects corrupted data', () => {
  assert.equal(isValidSaveV2(null), false);
  assert.equal(isValidSaveV2({ version: 1 }), false);
  assert.equal(
    isValidSaveV2({
      version: 2,
      savedAt: new Date().toISOString(),
      player: { x: Number.NaN, y: 0, z: 0, yaw: 0, distanceTraveled: 0 },
      stats: { money: 5000, level: 1 },
      quests: [],
    }),
    false,
  );
  assert.equal(
    isValidSaveV2({
      version: 2,
      savedAt: new Date().toISOString(),
      player: { x: 1, y: 0, z: 2, yaw: 0, distanceTraveled: 10 },
      stats: { money: 5000, level: 1 },
      quests: createInitialQuestsV2(),
    }),
    true,
  );
});

test('buildDialogueTree exposes welcome quest claim action for receptionist', () => {
  const tree = buildDialogueTree('npc-receptionist', 'Mai Anh', 'Xin chào', {
    canClaimWelcome: true,
    welcomeClaimed: false,
  });
  const claimChoice = tree.root.choices.find((c) => c.claimQuestReward === 'quest-welcome');
  assert.ok(claimChoice, 'receptionist should expose claim choice when welcome quest is ready');
  assert.equal(claimChoice.nextNodeId, 'rewarded');
  assert.ok((claimChoice.reputationDelta ?? 0) > 0);
});
