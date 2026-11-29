import test from "node:test";
import assert from "node:assert/strict";
import {
  blendCarPose,
  buildOrbitalWaypoints,
  evaluateAsciiWaveCell,
  evaluateCatmullRom,
  getCarRearTirePositions,
  lerpAngle,
  smoothstep,
} from "../src/lib/carRenderer.ts";

test("buildOrbitalWaypoints places all waypoints outside centered card bounds with margin", () => {
  const card = { left: 470, top: 290, right: 970, bottom: 610 };
  const waypoints = buildOrbitalWaypoints(1440, 900, card, false);

  assert.equal(waypoints.length, 12);
  for (const wp of waypoints) {
    assert.ok(wp.x >= 24 && wp.x <= 1416, `x out of viewport: ${wp.x}`);
    assert.ok(wp.y >= 24 && wp.y <= 876, `y out of viewport: ${wp.y}`);
    const insideCardX = wp.x > card.left && wp.x < card.right;
    const insideCardY = wp.y > card.top && wp.y < card.bottom;
    assert.equal(insideCardX && insideCardY, false, `waypoint (${wp.x}, ${wp.y}) overlapped card`);
  }
});

test("evaluateCatmullRom returns finite pose and bounded slip angle", () => {
  const waypoints = buildOrbitalWaypoints(1280, 720, null, false);
  const pose = evaluateCatmullRom(waypoints, 0, 0.5);
  assert.ok(Number.isFinite(pose.x));
  assert.ok(Number.isFinite(pose.y));
  assert.ok(Number.isFinite(pose.angle));
  assert.ok(pose.slipStrength >= 0 && pose.slipStrength <= 1);
});

test("getCarRearTirePositions places left and right tires symmetrically behind center", () => {
  const tires = getCarRearTirePositions(100, 200, 0, 80, 38);
  assert.ok(tires.left.x < 100 && tires.right.x < 100);
  assert.equal(Math.round(tires.left.x), Math.round(tires.right.x));
  assert.ok(tires.left.y > 200 && tires.right.y < 200);
});

test("lerpAngle wraps cleanly across +/- PI boundary", () => {
  const next = lerpAngle(Math.PI - 0.1, -Math.PI + 0.1, 0.5);
  assert.ok(Math.abs(Math.abs(next) - Math.PI) < 0.05);
});

test("smoothstep clamps outside [edge0, edge1] and eases midpoint", () => {
  assert.equal(smoothstep(0, 100, -20), 0);
  assert.equal(smoothstep(0, 100, 140), 1);
  assert.equal(smoothstep(0, 100, 50), 0.5);
});

test("blendCarPose interpolates position and shortest-arc heading", () => {
  const orbit = { x: 200, y: 120, angle: 0 };
  const drive = { x: 700, y: 420, angle: Math.PI / 2 };

  const start = blendCarPose(orbit, drive, 0);
  assert.deepEqual(start, orbit);

  const mid = blendCarPose(orbit, drive, 0.5);
  assert.equal(mid.x, 450);
  assert.equal(mid.y, 270);
  assert.ok(Math.abs(mid.angle - Math.PI / 4) < 0.001);

  const end = blendCarPose(orbit, drive, 1);
  assert.equal(end.x, 700);
  assert.equal(end.y, 420);
  assert.ok(Math.abs(end.angle - Math.PI / 2) < 0.001);
});

test("evaluateAsciiWaveCell returns glyph and color inside wave bands and null outside", () => {
  let sawHit = false;
  let sawMiss = false;
  for (let y = 0; y < 800; y += 32) {
    for (let x = 0; x < 1200; x += 40) {
      const sample = evaluateAsciiWaveCell(x, y, 0.5);
      if (sample) {
        sawHit = true;
        assert.ok(sample.glyph.length === 1);
        assert.ok(sample.alpha > 0 && sample.alpha <= 1);
      } else {
        sawMiss = true;
      }
    }
  }
  assert.equal(sawHit, true);
  assert.equal(sawMiss, true);
});

test("buildOrbitalWaypoints preserves >= 34px horizontal clearance on 375x812 mobile", () => {
  const mobileCard = { left: 55.5, top: 200, right: 319.5, bottom: 600 };
  const waypoints = buildOrbitalWaypoints(375, 812, mobileCard, true);
  assert.equal(waypoints.length, 12);
  for (const wp of waypoints) {
    assert.ok(wp.x >= 16 && wp.x <= 359, `mobile x out of safe margin: ${wp.x}`);
    const insideX = wp.x > mobileCard.left - 34 && wp.x < mobileCard.right + 34;
    const insideY = wp.y > mobileCard.top - 40 && wp.y < mobileCard.bottom + 40;
    assert.equal(insideX && insideY, false, `mobile waypoint (${wp.x}, ${wp.y}) encroached card`);
  }
});

test("evaluateCatmullRom handles negative segment indices and rejects empty waypoints", () => {
  const waypoints = buildOrbitalWaypoints(1280, 720, null, false);
  const pose = evaluateCatmullRom(waypoints, -3, 0.25);
  assert.ok(Number.isFinite(pose.x) && Number.isFinite(pose.y));
  assert.throws(() => evaluateCatmullRom([], 0, 0), /at least one waypoint/);
});

test("smoothstep handles equal edges cleanly", () => {
  assert.equal(smoothstep(5, 5, 4), 0);
  assert.equal(smoothstep(5, 5, 5), 1);
});
