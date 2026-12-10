import mongoose from "mongoose";

const daySlotSchema = new mongoose.Schema(
  {
    dayOfWeek: { type: Number, min: 0, max: 6, required: true }, // 0=Sun..6=Sat
    startTime: { type: String, required: true }, // HH:mm
    endTime: { type: String, required: true }, // HH:mm
    slotDurationMinutes: { type: Number, default: 30, min: 15, max: 120 },
  },
  { _id: false }
);

const availabilitySchema = new mongoose.Schema(
  {
    therapist: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    weeklySchedule: { type: [daySlotSchema], default: [] },
    exceptions: { type: [String], default: [] }, // YYYY-MM-DD dates off
  },
  { timestamps: true }
);

export const Availability = mongoose.model("Availability", availabilitySchema);
