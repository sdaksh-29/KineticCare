import mongoose from "mongoose";

const repDetailSchema = new mongoose.Schema(
  {
    repNumber: { type: Number, required: true, min: 1 },
    romDegrees: { type: Number, required: true, min: 0, max: 180 },
    durationSec: { type: Number, required: true, min: 0 },
    score: { type: Number, required: true, min: 0, max: 100 },
  },
  { _id: false }
);

const exerciseSessionSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    exerciseId: {
      type: String,
      required: true,
      enum: ["bicep_curl", "squat", "knee_extension", "shoulder_raise", "hip_abduction", "elbow_flexion"],
    },
    repsCompleted: { type: Number, required: true, min: 1 },
    averageRom: { type: Number, required: true, min: 0, max: 180 },
    averageScore: { type: Number, required: true, min: 0, max: 100 },
    durationSeconds: { type: Number, required: true, min: 0 },
    repDetails: { type: [repDetailSchema], default: [] },
    completedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export const ExerciseSession = mongoose.model("ExerciseSession", exerciseSessionSchema);
