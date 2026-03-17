import { Streak } from "../models/Streak.js";
import { XpProfile } from "../models/XpProfile.js";
import { Achievement } from "../models/Achievement.js";
import { Mission } from "../models/Mission.js";
import { computeWeeklyDisciplineScore } from "../services/disciplineService.js";
import { xpProgressToNextLevel } from "../services/leveling.js";
import { ensureActiveMissions } from "../services/missionService.js";

export async function getGamificationSummary(req, res) {
  const userId = req.user.id;
  const now = new Date();

  await ensureActiveMissions(userId, now);

  const [streak, xp, achievements, missions, discipline] = await Promise.all([
    Streak.findOne({ userId }).lean(),
    XpProfile.findOne({ userId }).lean(),
    Achievement.find({ userId }).sort({ unlockedAt: -1 }).limit(50).lean(),
    Mission.find({ userId, status: { $in: ["active", "completed"] } })
      .sort({ generatedAt: -1 })
      .limit(20)
      .lean(),
    computeWeeklyDisciplineScore(userId, now),
  ]);

  const progress = xpProgressToNextLevel(xp?.xp || 0);

  res.json({
    streak: streak || { current: 0, longest: 0, freezesRemaining: 1, lastActiveDateKey: null },
    xp: xp || { xp: 0, level: 1 },
    xpProgress: progress,
    achievements,
    missions,
    discipline,
  });
}

