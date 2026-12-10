import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    therapist: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    startTime: { type: String, required: true }, // HH:mm
    endTime: { type: String, required: true }, // HH:mm
    status: { type: String, enum: ["confirmed", "cancelled", "completed"], default: "confirmed" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

// Prevent double-booking race conditions on the same therapist slot.
appointmentSchema.index(
  { therapist: 1, date: 1, startTime: 1 },
  { unique: true, partialFilterExpression: { status: "confirmed" } }
);

export const Appointment = mongoose.model("Appointment", appointmentSchema);
