import test from 'node:test';
import assert from 'node:assert/strict';
import {
  reflectRay,
  intersectRayCircle,
  intersectRayRect,
  computeSolarBeam,
} from '../src/physics.js';
import { Reflector } from '../src/entities/reflector.js';
import { Receiver } from '../src/entities/receiver.js';

test('reflectRay reflects incoming vector across surface normal', () => {
  const reflected = reflectRay({ x: 1, y: 1 }, { x: 0, y: -1 });
  assert.ok(Math.abs(reflected.x - Math.SQRT1_2) < 1e-6);
  assert.ok(Math.abs(reflected.y - -Math.SQRT1_2) < 1e-6);
});

test('intersectRayCircle detects hit and miss', () => {
  const hit = intersectRayCircle({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 100, y: 0 }, 20);
  assert.equal(hit, 80);

  const miss = intersectRayCircle({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 100, y: 50 }, 20);
  assert.equal(miss, null);
});

test('intersectRayRect detects geyser eruption occlusion', () => {
  const rect = { x: 40, y: -50, width: 20, height: 100 };
  const hit = intersectRayRect({ x: 0, y: 0 }, { x: 1, y: 0 }, rect);
  assert.equal(hit, 40);
});

test('computeSolarBeam blocks receiver hit when geyser hazard is in path', () => {
  const sunPos = { x: 0, y: 0 };
  const reflectorPos = { x: 100, y: 100 };
  const receiverPos = { x: 200, y: 0 };

  const clear = computeSolarBeam({
    sunPos,
    reflectorPos,
    reflectorAngle: 0,
    receiverPos,
    receiverRadius: 30,
    hazards: [],
  });

  const blocked = computeSolarBeam({
    sunPos,
    reflectorPos,
    reflectorAngle: 0,
    receiverPos,
    receiverRadius: 30,
    hazards: [{ x: 130, y: -200, width: 40, height: 400 }],
  });

  assert.equal(blocked.isBlocked, true);
  assert.equal(blocked.isHit, false);
  assert.ok(clear.endPos.x !== blocked.endPos.x || clear.endPos.y !== blocked.endPos.y);
});

test('Reflector clamps angle within mechanical limits', () => {
  const r = new Reflector({ minAngle: -1.0, maxAngle: 0.5 });
  r.setTargetAngle(-5);
  assert.equal(r.targetAngle, -1.0);
  r.setTargetAngle(5);
  assert.equal(r.targetAngle, 0.5);
});

test('Receiver clamps energy between 0 and maxEnergy', () => {
  const rc = new Receiver({ maxEnergy: 100, chargeRate: 50, coolRate: 50 });
  rc.update(10, true);
  assert.equal(rc.energy, 100);
  assert.equal(rc.isCompleted, true);

  const rc2 = new Receiver({ maxEnergy: 100, chargeRate: 50, coolRate: 50 });
  rc2.update(10, false);
  assert.equal(rc2.energy, 0);
});
