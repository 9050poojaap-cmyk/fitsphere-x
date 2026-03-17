import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { Streak } from "../models/Streak.js";
import { applyStreakActivity } from "../services/streakService.js";

export const streakRoutes = Router();

streakRoutes.get("/", requireAuth, async (req, res) => {
  const userId = req.user.id;
  const streak = (await Streak.findOne({ userId }).lean()) || {
    current: 0,
    longest: 0,
    freezesRemaining: 1,
    lastActiveDateKey: null,
  };
  res.json({ streak });
});

// Optional: manual keep-alive (counts as activity)
streakRoutes.post("/touch", requireAuth, async (req, res) => {
  const userId = req.user.id;
  const { streak } = await applyStreakActivity(userId, new Date());
  res.json({ streak });
});

