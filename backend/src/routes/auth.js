import bcrypt from "bcryptjs";
import express from "express";
import { requireAuth, signAuthToken } from "../middleware/auth.js";
import { User } from "../models/User.js";

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { username, email, password, fullName, role = "patient", specialization = "", bio = "" } = req.body || {};
    if (!username || !email || !password || !fullName) {
      return res.status(400).json({ error: "username, email, password, and fullName are required" });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }
    const safeRole = ["patient", "therapist"].includes(role) ? role : "patient";
    const existing = await User.findOne({
      $or: [{ username: username.toLowerCase().trim() }, { email: email.toLowerCase().trim() }],
    });
    if (existing) {
      return res.status(409).json({ error: "Username or email is already registered" });
    }
    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      username: username.toLowerCase().trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role: safeRole,
      fullName: fullName.trim(),
      specialization,
      bio,
    });
    const token = signAuthToken(user);
    return res.status(201).json({
      token,
      user: { id: user._id, username: user.username, email: user.email, role: user.role, fullName: user.fullName },
    });
  } catch (err) {
    return res.status(500).json({ error: "Registration failed", detail: err.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { identifier, username, email, password } = req.body || {};
    const loginId = String(identifier || username || email || "").trim().toLowerCase();
    if (!loginId || !password) {
      return res.status(400).json({ error: "Please provide username/email and password" });
    }
    const user = await User.findOne({ $or: [{ username: loginId }, { email: loginId }] });
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const ok = await bcrypt.compare(String(password), user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = signAuthToken(user);
    return res.json({
      token,
      user: { id: user._id, username: user.username, email: user.email, role: user.role, fullName: user.fullName },
    });
  } catch (err) {
    return res.status(500).json({ error: "Login failed", detail: err.message });
  }
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id).select("-passwordHash");
  if (!user) return res.status(404).json({ error: "User not found" });
  return res.json({ user });
});

export default router;
