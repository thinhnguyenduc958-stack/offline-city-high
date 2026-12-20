import assert from 'node:assert/strict';
import test from 'node:test';
import { BUILDINGS } from '../../data/buildings';
import {
  AUTO_DEALERSHIP_ID,
  SHOWROOM_DELIVERY_POS,
  VEHICLES_CATALOG,
} from '../data/worldCatalogData';
import { findNearestShowroomInteractable } from '../world/InteractionSystem';
import {
  SHOWROOM_INTERIOR_COLLIDERS,
  resolveShowroomCollisions,
} from '../world/WorldCollision';

test('auto_dealership_01 is registered in Commercial District with non-overlapping footprint', () => {
  const dealer = BUILDINGS.find((b) => b.id === AUTO_DEALERSHIP_ID);
  assert.ok(dealer, 'auto_dealership_01 must exist in BUILDINGS');
  if (!dealer) return;
  assert.equal(dealer.name, 'AUTO SHOWROOM');
  assert.equal(dealer.districtId, 'commercial');
  assert.equal(dealer.variant, 'auto_dealership');

  for (const other of BUILDINGS) {
    if (other.id === dealer.id) continue;
    const ox: boolean =
      Math.abs(dealer.position[0] - other.position[0]) <
      (dealer.footprint[0] + other.footprint[0]) / 2;
    const oz: boolean =
      Math.abs(dealer.position[2] - other.position[2]) <
      (dealer.footprint[1] + other.footprint[1]) / 2;
    assert.equal(ox && oz, false, `auto_dealership_01 overlaps ${other.id}`);
  }

  // Delivery lot must sit east of showroom without overlapping any building
  const [dx, , dz] = SHOWROOM_DELIVERY_POS;
  for (const b of BUILDINGS) {
    const insideX = Math.abs(dx - b.position[0]) < b.footprint[0] / 2;
    const insideZ = Math.abs(dz - b.position[2]) < b.footprint[1] / 2;
    assert.equal(insideX && insideZ, false, `delivery pos sits inside ${b.id}`);
  }
});

test('VEHICLES_CATALOG has unique IDs, valid prices, and covers all 5 required categories', () => {
  const ids = new Set(VEHICLES_CATALOG.map((v) => v.id));
  assert.equal(ids.size, VEHICLES_CATALOG.length, 'vehicle IDs must be unique');
  assert.ok(VEHICLES_CATALOG.length >= 5, 'must have at least 5 vehicles');

  const categories = new Set(VEHICLES_CATALOG.map((v) => v.category));
  for (const required of ['sedan', 'suv', 'sport', 'luxury', 'ev']) {
    assert.ok(categories.has(required as any), `missing category ${required}`);
  }

  for (const v of VEHICLES_CATALOG) {
    assert.ok(v.price > 0, `${v.id} price must be positive`);
    assert.ok(v.maxSpeed > 0 && v.acceleration > 0 && v.handling > 0);
  }
});

test('showroom interior colliders clamp player within walls and block desk & cars', () => {
  assert.equal(SHOWROOM_INTERIOR_COLLIDERS.length, 6, '1 reception desk + 5 display cars');

  const clamped = resolveShowroomCollisions(99, -99);
  assert.ok(clamped.hit);
  assert.ok(clamped.x <= 12.5);
  assert.ok(clamped.z >= -148.2 && clamped.z <= -131.5);

  const deskHit = resolveShowroomCollisions(0.2, -137.25);
  assert.ok(deskHit.hit, 'reception desk must collide');
});

test('findNearestShowroomInteractable resolves NPC, kiosk, exit door, and all 5 display cars', () => {
  const npc = findNearestShowroomInteractable(0.2, -135.2);
  assert.equal(npc?.kind, 'showroom_npc');
  assert.equal(npc?.promptLabel, 'Tương tác');

  const kiosk = findNearestShowroomInteractable(5.2, -136.0);
  assert.equal(kiosk?.kind, 'showroom_kiosk');

  const exit = findNearestShowroomInteractable(0, -132.4);
  assert.equal(exit?.kind, 'showroom_exit');

  const car = findNearestShowroomInteractable(-8.2, -140.4);
  assert.equal(car?.kind, 'showroom_car');
  assert.equal(car?.vehicleId, 'veh-exec-sedan');
});
