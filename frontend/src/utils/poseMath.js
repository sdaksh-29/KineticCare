/**
 * Core biomechanics & rep-scoring engine for KineticCare (runs 100% in-browser).
 *
 * - MediaPipe Pose supplies 33 landmarks with (x, y, z, visibility).
 * - Visibility guard requires all 3 active landmarks >= 0.55 before computing angles.
 * - Joint angle uses vector dot product clamped to [-1, 1] for numerical stability.
 * - Rep score (0–100) = 70% Range-of-Motion (ROM) + 30% Speed Control (1.2s–8.0s ideal).
 */

export const MIN_VISIBILITY = 0.55;

export const EXERCISES = {
  bicep_curl: {
    id: "bicep_curl",
    name: "Bicep Curl",
    landmarks: [12, 14, 16], // right shoulder, elbow, wrist
    bentThreshold: 90,
    straightThreshold: 150,
    targetRom: 110,
    mode: "flex_first", // bends below bentThreshold then straightens past straightThreshold
  },
  squat: {
    id: "squat",
    name: "Bodyweight Squat",
    landmarks: [24, 26, 28], // right hip, knee, ankle
    bentThreshold: 100,
    straightThreshold: 160,
    targetRom: 90,
    mode: "flex_first",
  },
  knee_extension: {
    id: "knee_extension",
    name: "Seated Knee Extension",
    landmarks: [24, 26, 28],
    bentThreshold: 105,
    straightThreshold: 165,
    targetRom: 80,
    mode: "flex_first",
  },
  shoulder_raise: {
    id: "shoulder_raise",
    name: "Lateral Shoulder Raise",
    landmarks: [24, 12, 14], // hip, shoulder, elbow
    bentThreshold: 35,
    straightThreshold: 85,
    targetRom: 75,
    mode: "extend_first",
  },
  hip_abduction: {
    id: "hip_abduction",
    name: "Standing Hip Abduction",
    landmarks: [12, 24, 26], // shoulder, hip, knee
    bentThreshold: 145,
    straightThreshold: 170,
    targetRom: 35,
    mode: "flex_first",
  },
  elbow_flexion: {
    id: "elbow_flexion",
    name: "Left Elbow Flexion",
    landmarks: [11, 13, 15], // left shoulder, elbow, wrist
    bentThreshold: 90,
    straightThreshold: 150,
    targetRom: 110,
    mode: "flex_first",
  },
};

export function areLandmarksVisible(a, b, c, minVis = MIN_VISIBILITY) {
  if (!a || !b || !c) return false;
  return (a.visibility ?? 1) >= minVis && (b.visibility ?? 1) >= minVis && (c.visibility ?? 1) >= minVis;
}

/**
 * Compute interior angle (degrees, 0–180) at vertex b given points a, b, c.
 */
export function calculateJointAngle(a, b, c) {
  const v1x = a.x - b.x;
  const v1y = a.y - b.y;
  const v2x = c.x - b.x;
  const v2y = c.y - b.y;
  const mag1 = Math.hypot(v1x, v1y);
  const mag2 = Math.hypot(v2x, v2y);
  if (mag1 === 0 || mag2 === 0) return 0;
  const cosTheta = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (mag1 * mag2)));
  return (Math.acos(cosTheta) * 180) / Math.PI;
}

/**
 * Score a single repetition out of 100:
 *  - 70% Range of Motion (romDegrees / targetRom, capped at 1.0)
 *  - 30% Speed Control (1.2s–8.0s gets full 30 pts; linear penalty outside)
 */
export function scoreRepetition(romDegrees, targetRom, durationSec) {
  const romRatio = targetRom > 0 ? Math.min(1, Math.max(0, romDegrees / targetRom)) : 0;
  const romScore = romRatio * 70;

  let speedScore = 30;
  if (durationSec < 1.2) {
    speedScore = Math.max(0, (durationSec / 1.2) * 30);
  } else if (durationSec > 8.0) {
    speedScore = Math.max(0, 30 - (durationSec - 8.0) * 5);
  }
  return Math.round(Math.min(100, Math.max(0, romScore + speedScore)));
}

/**
 * Stateful repetition counter & feedback generator for one exercise session.
 */
export class RepTracker {
  constructor(exerciseId) {
    const cfg = EXERCISES[exerciseId];
    if (!cfg) throw new Error(`Unknown exercise: ${exerciseId}`);
    this.cfg = cfg;
    this.phase = "idle"; // idle | active
    this.minAngle = 180;
    this.maxAngle = 0;
    this.repStartMs = null;
    this.reps = [];
    this.banner = "Position yourself clearly in frame";
  }

  update(angle, timestampMs = Date.now()) {
    const { bentThreshold, straightThreshold, targetRom, mode } = this.cfg;
    let completedRep = null;

    if (mode === "flex_first") {
      if (this.phase === "idle") {
        this.maxAngle = Math.max(this.maxAngle, angle);
        if (angle < bentThreshold) {
          this.phase = "active";
          this.minAngle = angle;
          this.repStartMs = timestampMs;
          this.banner = "Good flexion — now extend fully";
        } else {
          this.banner = "Bend smoothly into the target zone";
        }
      } else {
        this.minAngle = Math.min(this.minAngle, angle);
        this.maxAngle = Math.max(this.maxAngle, angle);
        if (angle > straightThreshold) {
          const rom = Math.max(0, Math.min(180, this.maxAngle - this.minAngle));
          const durationSec = Math.max(0.1, (timestampMs - (this.repStartMs ?? timestampMs)) / 1000);
          const score = scoreRepetition(rom, targetRom, durationSec);
          completedRep = {
            repNumber: this.reps.length + 1,
            romDegrees: Math.round(rom * 10) / 10,
            durationSec: Math.round(durationSec * 100) / 100,
            score,
          };
          this.reps.push(completedRep);
          this.phase = "idle";
          this.minAngle = 180;
          this.maxAngle = angle;
          this.banner = `Rep ${completedRep.repNumber} complete (Score: ${score}/100)`;
        } else {
          this.banner = "Keep going – full range";
        }
      }
    } else {
      // extend_first (e.g., shoulder raise)
      if (this.phase === "idle") {
        this.minAngle = Math.min(this.minAngle, angle);
        if (angle > straightThreshold) {
          this.phase = "active";
          this.maxAngle = angle;
          this.repStartMs = timestampMs;
          this.banner = "Good lift — lower slowly";
        } else {
          this.banner = "Raise smoothly to target height";
        }
      } else {
        this.maxAngle = Math.max(this.maxAngle, angle);
        this.minAngle = Math.min(this.minAngle, angle);
        if (angle < bentThreshold) {
          const rom = Math.max(0, Math.min(180, this.maxAngle - this.minAngle));
          const durationSec = Math.max(0.1, (timestampMs - (this.repStartMs ?? timestampMs)) / 1000);
          const score = scoreRepetition(rom, targetRom, durationSec);
          completedRep = {
            repNumber: this.reps.length + 1,
            romDegrees: Math.round(rom * 10) / 10,
            durationSec: Math.round(durationSec * 100) / 100,
            score,
          };
          this.reps.push(completedRep);
          this.phase = "idle";
          this.maxAngle = 0;
          this.minAngle = angle;
          this.banner = `Rep ${completedRep.repNumber} complete (Score: ${score}/100)`;
        } else {
          this.banner = "Keep going – return to start";
        }
      }
    }
    return completedRep;
  }

  summary(durationSeconds) {
    const count = this.reps.length;
    const avgRom = count ? Math.round((this.reps.reduce((a, r) => a + r.romDegrees, 0) / count) * 10) / 10 : 0;
    const avgScore = count ? Math.round(this.reps.reduce((a, r) => a + r.score, 0) / count) : 0;
    return {
      exerciseId: this.cfg.id,
      repsCompleted: count,
      averageRom: avgRom,
      averageScore: avgScore,
      durationSeconds: Math.max(1, Math.round(durationSeconds)),
      repDetails: this.reps,
    };
  }
}
