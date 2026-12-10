import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { Appointment } from "../models/Appointment.js";
import { Availability } from "../models/Availability.js";
import { Notification } from "../models/Notification.js";
import { User } from "../models/User.js";
import { computeAvailableSlots } from "../utils/slots.js";

const router = express.Router();

router.get("/slots", requireAuth, async (req, res) => {
  const { therapistId, date } = req.query;
  if (!therapistId || !date) {
    return res.status(400).json({ error: "therapistId and date (YYYY-MM-DD) are required" });
  }
  const avail = await Availability.findOne({ therapist: therapistId });
  if (!avail) {
    return res.json({ slots: [] });
  }
  const booked = await Appointment.find({ therapist: therapistId, date, status: "confirmed" }).select("startTime");
  const slots = computeAvailableSlots(
    avail,
    String(date),
    booked.map((b) => b.startTime)
  );
  return res.json({ slots });
});

router.post("/", requireAuth, requireRole("patient"), async (req, res) => {
  try {
    const { therapistId, date, startTime, endTime, notes = "" } = req.body || {};
    if (!therapistId || !date || !startTime || !endTime) {
      return res.status(400).json({ error: "therapistId, date, startTime, and endTime are required" });
    }
    const therapist = await User.findOne({ _id: therapistId, role: "therapist" });
    if (!therapist) {
      return res.status(404).json({ error: "Therapist not found" });
    }
    const appointment = await Appointment.create({
      patient: req.user.id,
      therapist: therapistId,
      date,
      startTime,
      endTime,
      notes,
      status: "confirmed",
    });
    await Notification.insertMany([
      { user: req.user.id, message: `Appointment confirmed with ${therapist.fullName} on ${date} at ${startTime}.` },
      { user: therapistId, message: `New appointment booked on ${date} at ${startTime}.` },
    ]);
    return res.status(201).json({ appointment });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: "This slot has already been booked" });
    }
    return res.status(500).json({ error: "Could not book appointment", detail: err.message });
  }
});

router.get("/", requireAuth, async (req, res) => {
  const filter =
    req.user.role === "therapist"
      ? { therapist: req.user.id }
      : req.user.role === "admin"
        ? {}
        : { patient: req.user.id };
  const appointments = await Appointment.find(filter)
    .populate("patient", "fullName email")
    .populate("therapist", "fullName specialization")
    .sort({ date: 1, startTime: 1 });
  return res.json({ appointments });
});

router.patch("/:id/cancel", requireAuth, async (req, res) => {
  const appt = await Appointment.findById(req.params.id);
  if (!appt) return res.status(404).json({ error: "Appointment not found" });
  const isOwner = String(appt.patient) === req.user.id || String(appt.therapist) === req.user.id;
  if (!isOwner && req.user.role !== "admin") {
    return res.status(403).json({ error: "Not authorised to cancel this appointment" });
  }
  appt.status = "cancelled";
  await appt.save();
  return res.json({ appointment: appt });
});

export default router;
