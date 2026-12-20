import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILDINGS } from '../data/buildings';
import { DISTRICTS } from '../data/districts';
import { terrainHeightAt } from '../data/layout';
import {
  advanceGameTime,
  computeBuildingCameraFocus,
  filterBuildings,
  formatGameTime,
  getCitySummaryStats,
  isSoftwareGlRendererString,
  normalizeVietnamese,
} from './cityLogic';

test('contains at least 12 distinct buildings across all 5 districts', () => {
  assert.ok(BUILDINGS.length >= 12, `Expected >=12 buildings, got ${BUILDINGS.length}`);
  const ids = new Set(BUILDINGS.map((b) => b.id));
  assert.equal(ids.size, BUILDINGS.length, 'Every building must have a unique ID');

  const variants = new Set(BUILDINGS.map((b) => b.variant));
  assert.equal(variants.size, BUILDINGS.length, 'Every building must have a distinct visual variant');

  const stats = getCitySummaryStats(BUILDINGS);
  for (const district of DISTRICTS) {
    assert.ok(
      stats.countsByDistrict[district.id] >= 2,
      `District ${district.id} should have at least 2 buildings`,
    );
  }
  assert.ok(stats.totalPopulation > 1000);
});

test('filterBuildings matches district and unaccented Vietnamese search queries', () => {
  const techBuildings = filterBuildings(BUILDINGS, 'technology', '');
  assert.equal(techBuildings.length, 3);
  assert.ok(techBuildings.every((b) => b.districtId === 'technology'));

  const aiMatches = filterBuildings(BUILDINGS, 'all', 'nghien cuu ai');
  assert.equal(aiMatches.length, 1);
  assert.equal(aiMatches[0].id, 'tech-ai-center');

  const cafeMatches = filterBuildings(BUILDINGS, 'commercial', 'ca phe');
  assert.equal(cafeMatches.length, 1);
  assert.equal(cafeMatches[0].id, 'com-cafe');

  assert.equal(normalizeVietnamese('Đình Hồ Trung Tâm'), 'dinh ho trung tam');
});

test('game time formatting and wrap-around progression work accurately', () => {
  assert.equal(formatGameTime(9 * 60 + 5), '09:05');
  assert.equal(formatGameTime(23 * 60 + 59), '23:59');
  assert.equal(formatGameTime(1440 + 45), '00:45');
  assert.equal(advanceGameTime(1438, 2, 2), 2);
});

test('camera focus and software renderer detection produce valid results', () => {
  const hq = BUILDINGS.find((b) => b.id === 'biz-hq')!;
  const focus = computeBuildingCameraFocus(hq);
  assert.equal(focus.target[0], hq.position[0]);
  assert.ok(focus.position[1] > focus.target[1]);

  assert.equal(isSoftwareGlRendererString('Google Inc. (Google) ANGLE (SwiftShader)'), true);
  assert.equal(isSoftwareGlRendererString('llvmpipe (LLVM 15.0.7)'), true);
  assert.equal(isSoftwareGlRendererString('NVIDIA GeForce RTX 4080'), false);
});

test('city core terrain stays flat while outer perimeter hills elevate gently', () => {
  assert.equal(terrainHeightAt(0, 0), 0);
  assert.equal(terrainHeightAt(54, -54), 0);
  assert.ok(terrainHeightAt(120, 120) >= 0);
  assert.ok(terrainHeightAt(130, 80) > 0);
});

test('no two buildings overlap in X/Z footprint', () => {
  for (let i = 0; i < BUILDINGS.length; i++) {
    for (let j = i + 1; j < BUILDINGS.length; j++) {
      const a = BUILDINGS[i];
      const b = BUILDINGS[j];
      const dx = Math.abs(a.position[0] - b.position[0]);
      const dz = Math.abs(a.position[2] - b.position[2]);
      const minX = (a.footprint[0] + b.footprint[0]) / 2;
      const minZ = (a.footprint[1] + b.footprint[1]) / 2;
      const overlaps = dx < minX && dz < minZ;
      assert.equal(
        overlaps,
        false,
        `Buildings ${a.id} and ${b.id} overlap (${dx} < ${minX}, ${dz} < ${minZ})`,
      );
    }
  }
});
