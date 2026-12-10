export const SUPPORTED_EXERCISES = new Set([
  "bicep_curl",
  "squat",
  "knee_extension",
  "shoulder_raise",
  "hip_abduction",
  "elbow_flexion",
]);

export function clamp(value, min, max) {
  const num = Number(value);
  if (!Number.isFinite(num)) return min;
  return Math.min(max, Math.max(min, num));
}

export function sanitizeSessionPayload(body) {
  const exerciseId = String(body?.exerciseId || "").trim();
  if (!SUPPORTED_EXERCISES.has(exerciseId)) {
    return { error: "Unsupported exercise type" };
  }

  const repsCompleted = Math.floor(Number(body?.repsCompleted || 0));
  if (!Number.isFinite(repsCompleted) || repsCompleted < 1) {
    return { error: "At least one completed repetition is required" };
  }

  const repDetails = Array.isArray(body?.repDetails)
    ? body.repDetails.map((rep, idx) => ({
        repNumber: Math.max(1, Math.floor(Number(rep?.repNumber ?? idx + 1))),
        romDegrees: Math.round(clamp(rep?.romDegrees ?? 0, 0, 180) * 10) / 10,
        durationSec: Math.round(clamp(rep?.durationSec ?? 0, 0, 600) * 100) / 100,
        score: Math.round(clamp(rep?.score ?? 0, 0, 100)),
      }))
    : [];

  const averageRom = Math.round(clamp(body?.averageRom ?? 0, 0, 180) * 10) / 10;
  const averageScore = Math.round(clamp(body?.averageScore ?? 0, 0, 100));
  const durationSeconds = Math.round(clamp(body?.durationSeconds ?? 0, 0, 7200));

  return {
    data: {
      exerciseId,
      repsCompleted,
      averageRom,
      averageScore,
      durationSeconds,
      repDetails,
    },
  };
}
