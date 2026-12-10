import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { ExerciseSession } from "../models/ExerciseSession.js";
import { sanitizeSessionPayload } from "../utils/validation.js";

const router = express.Router();

router.post("/save", requireAuth, requireRole("patient"), async (req, res) => {
  const { data, error } = sanitizeSessionPayload(req.body);
  if (error) {
    return res.status(400).json({ error });
  }
  const session = await ExerciseSession.create({
    patient: req.user.id,
    ...data,
  });
  return res.status(201).json({ session });
});

router.get("/", requireAuth, async (req, res) => {
  const filter = req.user.role === "patient" ? { patient: req.user.id } : {};
  const sessions = await ExerciseSession.find(filter).sort({ completedAt: -1 }).limit(100);
  return res.json({ sessions });
});

export default router;
