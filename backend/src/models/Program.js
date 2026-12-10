import mongoose from "mongoose";

const programExerciseSchema = new mongoose.Schema(
  {
    exerciseId: {
      type: String,
      required: true,
      enum: ["bicep_curl", "squat", "knee_extension", "shoulder_raise", "hip_abduction", "elbow_flexion"],
    },
    targetReps: { type: Number, required: true, min: 1, max: 100 },
    targetSets: { type: Number, default: 3, min: 1, max: 10 },
    notes: { type: String, default: "" },
  },
  { _id: false }
);

const programSchema = new mongoose.Schema(
  {
    therapist: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    exercises: { type: [programExerciseSchema], default: [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Program = mongoose.model("Program", programSchema);
