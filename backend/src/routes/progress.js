import express from "express";
import { requireAuth } from "../middleware/auth.js";
import { ExerciseSession } from "../models/ExerciseSession.js";
import { computeDailyStreak } from "../utils/streak.js";

const router = express.Router();

router.get("/summary", requireAuth, async (req, res) => {
  const targetPatient = req.user.role === "patient" ? req.user.id : req.query.patientId || req.user.id;
  const sessions = await ExerciseSession.find({ patient: targetPatient }).sort({ completedAt: 1 });
  const totalSessions = sessions.length;
  const totalReps = sessions.reduce((acc, s) => acc + s.repsCompleted, 0);
  const averageScore = totalSessions
    ? Math.round(sessions.reduce((acc, s) => acc + s.averageScore, 0) / totalSessions)
    : 0;
  const streakDays = computeDailyStreak(sessions.map((s) => s.completedAt));

  const dailyMap = new Map();
  for (const s of sessions) {
    const day = new Date(s.completedAt).toISOString().slice(0, 10);
    const cur = dailyMap.get(day) || { date: day, reps: 0, scoreSum: 0, count: 0 };
    cur.reps += s.repsCompleted;
    cur.scoreSum += s.averageScore;
    cur.count += 1;
    dailyMap.set(day, cur);
  }
  const dailyProgress = Array.from(dailyMap.values()).map((d) => ({
    date: d.date,
    reps: d.reps,
    averageScore: Math.round(d.scoreSum / d.count),
  }));

  return res.json({ totalSessions, totalReps, averageScore, streakDays, dailyProgress });
});

export default router;
