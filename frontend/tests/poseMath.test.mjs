import assert from "node:assert/strict";
import test from "node:test";
import {
  EXERCISES,
  RepTracker,
  areLandmarksVisible,
  calculateJointAngle,
  scoreRepetition,
} from "../src/utils/poseMath.js";

test("calculateJointAngle computes exact 90 and 180 degree angles", () => {
  const rightAngle = calculateJointAngle({ x: 0, y: 1 }, { x: 0, y: 0 }, { x: 1, y: 0 });
  assert.ok(Math.abs(rightAngle - 90) < 1e-6);

  const straightAngle = calculateJointAngle({ x: -1, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 0 });
  assert.ok(Math.abs(straightAngle - 180) < 1e-6);
});

test("areLandmarksVisible enforces 0.55 minimum visibility threshold", () => {
  assert.equal(areLandmarksVisible({ visibility: 0.9 }, { visibility: 0.7 }, { visibility: 0.6 }), true);
  assert.equal(areLandmarksVisible({ visibility: 0.9 }, { visibility: 0.54 }, { visibility: 0.8 }), false);
});

test("scoreRepetition gives 100 for full ROM and ideal speed (1.2s–8.0s)", () => {
  assert.equal(scoreRepetition(110, 110, 3.0), 100);
  // Too fast (0.6s -> half of 30 speed pts = 15) + full ROM (70) = 85
  assert.equal(scoreRepetition(110, 110, 0.6), 85);
  // Half ROM (35) + ideal speed (30) = 65
  assert.equal(scoreRepetition(55, 110, 2.5), 65);
});

test("RepTracker counts a complete bicep curl rep and produces session summary", () => {
  const tracker = new RepTracker("bicep_curl");
  assert.equal(tracker.update(165, 1000), null); // starting straight
  assert.equal(tracker.update(70, 2000), null); // bent below 90
  const rep = tracker.update(160, 4500); // extended past 150 (2.5s duration)
  assert.ok(rep);
  assert.equal(rep.repNumber, 1);
  assert.equal(rep.romDegrees, 95);
  assert.ok(rep.score >= 85 && rep.score <= 100);

  const summary = tracker.summary(12);
  assert.equal(summary.repsCompleted, 1);
  assert.equal(summary.exerciseId, "bicep_curl");
});

test("all 6 rehabilitation exercises are configured", () => {
  assert.equal(Object.keys(EXERCISES).length, 6);
});
