import assert from "node:assert/strict";
import test from "node:test";
import { computeAvailableSlots } from "../src/utils/slots.js";
import { computeDailyStreak } from "../src/utils/streak.js";
import { clamp, sanitizeSessionPayload } from "../src/utils/validation.js";

test("clamp enforces numeric bounds safely", () => {
  assert.equal(clamp(250, 0, 180), 180);
  assert.equal(clamp(-20, 0, 100), 0);
  assert.equal(clamp("abc", 0, 100), 0);
  assert.equal(clamp(85, 0, 100), 85);
});

test("sanitizeSessionPayload rejects zero-rep sessions and unsupported exercises", () => {
  assert.match(sanitizeSessionPayload({ exerciseId: "bicep_curl", repsCompleted: 0 }).error, /At least one/);
  assert.match(sanitizeSessionPayload({ exerciseId: "invalid_move", repsCompleted: 5 }).error, /Unsupported/);
});

test("sanitizeSessionPayload clamps out-of-range angles and scores", () => {
  const { data, error } = sanitizeSessionPayload({
    exerciseId: "bicep_curl",
    repsCompleted: 3,
    averageRom: 250,
    averageScore: 140,
    durationSeconds: 35,
    repDetails: [{ repNumber: 1, romDegrees: 220, durationSec: 2.5, score: -10 }],
  });
  assert.equal(error, undefined);
  assert.equal(data.averageRom, 180);
  assert.equal(data.averageScore, 100);
  assert.equal(data.repDetails[0].romDegrees, 180);
  assert.equal(data.repDetails[0].score, 0);
});

test("computeAvailableSlots excludes booked slots and exception dates", () => {
  const availability = {
    weeklySchedule: [{ dayOfWeek: 1, startTime: "09:00", endTime: "11:00", slotDurationMinutes: 30 }],
    exceptions: ["2026-12-14"],
  };
  // 2026-12-07 is a Monday (dayOfWeek = 1)
  const slots = computeAvailableSlots(availability, "2026-12-07", ["09:30"]);
  assert.deepEqual(
    slots.map((s) => s.startTime),
    ["09:00", "10:00", "10:30"]
  );
  // Exception day returns zero slots
  assert.deepEqual(computeAvailableSlots(availability, "2026-12-14", []), []);
});

test("computeDailyStreak counts consecutive days ending today or yesterday", () => {
  const now = new Date("2026-12-10T12:00:00Z");
  assert.equal(
    computeDailyStreak(["2026-12-10T08:00:00Z", "2026-12-09T18:00:00Z", "2026-12-08T09:00:00Z"], now),
    3
  );
  assert.equal(computeDailyStreak(["2026-12-07T08:00:00Z"], now), 0);
});
