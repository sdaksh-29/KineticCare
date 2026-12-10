import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { Availability } from "../models/Availability.js";
import { Notification } from "../models/Notification.js";
import { Program } from "../models/Program.js";
import { User } from "../models/User.js";

export const programsRouter = express.Router();

programsRouter.post("/", requireAuth, requireRole("therapist", "admin"), async (req, res) => {
  const { patientId, title, exercises = [] } = req.body || {};
  if (!patientId || !title || !Array.isArray(exercises) || exercises.length === 0) {
    return res.status(400).json({ error: "patientId, title, and at least one exercise are required" });
  }
  const program = await Program.create({
    therapist: req.user.id,
    patient: patientId,
    title: title.trim(),
    exercises,
  });
  await Notification.create({ user: patientId, message: `New rehab program assigned: ${program.title}` });
  return res.status(201).json({ program });
});

programsRouter.get("/", requireAuth, async (req, res) => {
  const filter = req.user.role === "therapist" ? { therapist: req.user.id } : { patient: req.user.id };
  const programs = await Program.find(filter).populate("therapist", "fullName specialization").sort({ createdAt: -1 });
  return res.json({ programs });
});

export const therapistsRouter = express.Router();

therapistsRouter.get("/", requireAuth, async (_req, res) => {
  const therapists = await User.find({ role: "therapist" }).select("-passwordHash");
  return res.json({ therapists });
});

therapistsRouter.put("/availability", requireAuth, requireRole("therapist"), async (req, res) => {
  const { weeklySchedule = [], exceptions = [] } = req.body || {};
  const availability = await Availability.findOneAndUpdate(
    { therapist: req.user.id },
    { weeklySchedule, exceptions },
    { new: true, upsert: true }
  );
  return res.json({ availability });
});

export const notificationsRouter = express.Router();

notificationsRouter.get("/", requireAuth, async (req, res) => {
  const notifications = await Notification.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(50);
  return res.json({ notifications });
});

notificationsRouter.patch("/:id/read", requireAuth, async (req, res) => {
  const notif = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { read: true },
    { new: true }
  );
  if (!notif) return res.status(404).json({ error: "Notification not found" });
  return res.json({ notification: notif });
});
