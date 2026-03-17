import { XpProfile } from "../models/XpProfile.js";
import { Achievement } from "../models/Achievement.js";
import { Workout } from "../models/Workout.js";
import { DietLog } from "../models/DietLog.js";
import { WeightLog } from "../models/WeightLog.js";
import { Mission } from "../models/Mission.js";
import { applyStreakActivity } from "./streakService.js";
import { levelForXp } from "./leveling.js";
import { ensureActiveMissions, applyMissionProgressFromEvent } from "./missionService.js";

const XP_RULES = {
  workout_logged: 20,
  meal_logged: 10,
  weight_logged: 5,
  mission_completed: 25,
  streak_milestone: 10,
};

export async function awardXp(userId, reasonKey, occurredAt = new Date()) {
  const delta = XP_RULES[reasonKey] ?? 0;
  if (!delta) return null;

  const xpDoc = (await XpProfile.findOne({ userId })) || new XpProfile({ userId, xp: 0, level: 1 });
  xpDoc.xp += delta;
  xpDoc.level = levelForXp(xpDoc.xp);
  await xpDoc.save();
  return { xp: xpDoc.xp, level: xpDoc.level, delta, reasonKey, occurredAt };
}

async function unlockAchievementOnce({ userId, key, title, description, meta = {} }) {
  try {
    const doc = await Achievement.create({
      userId,
      key,
      title,
      description,
      unlockedAt: new Date(),
      meta,
    });
    return doc;
  } catch (e) {
    // ignore duplicates
    return null;
  }
}

async function evaluateAchievements(userId, streakDoc) {
  const [workouts, dietLogs, weightLogs] = await Promise.all([
    Workout.countDocuments({ userId }),
    DietLog.countDocuments({ userId }),
    WeightLog.countDocuments({ userId }),
  ]);

  const unlocked = [];

  if (workouts >= 1) {
    unlocked.push(
      await unlockAchievementOnce({
        userId,
        key: "first_workout",
        title: "First Workout",
        description: "Logged your first workout. Momentum starts now.",
      })
    );
  }

  if ((streakDoc?.current || 0) >= 7) {
    unlocked.push(
      await unlockAchievementOnce({
        userId,
        key: "seven_day_warrior",
        title: "7-Day Warrior",
        description: "Maintained a 7-day activity streak.",
        meta: { streak: streakDoc.current },
      })
    );
  }

  if (workouts >= 30) {
    unlocked.push(
      await unlockAchievementOnce({
        userId,
        key: "thirty_workout_champion",
        title: "30-Workout Champion",
        description: "Completed 30 workouts. Consistency pays off.",
        meta: { workouts },
      })
    );
  }

  if (dietLogs >= 10) {
    unlocked.push(
      await unlockAchievementOnce({
        userId,
        key: "nutrition_novice",
        title: "Nutrition Novice",
        description: "Logged 10 meals. Awareness is power.",
        meta: { meals: dietLogs },
      })
    );
  }

  if (weightLogs >= 5) {
    unlocked.push(
      await unlockAchievementOnce({
        userId,
        key: "progress_tracker",
        title: "Progress Tracker",
        description: "Logged your weight 5 times. Tracking builds clarity.",
        meta: { weighIns: weightLogs },
      })
    );
  }

  return unlocked.filter(Boolean);
}

export async function recordEvent(userId, event) {
  const occurredAt = event.occurredAt ? new Date(event.occurredAt) : new Date();

  // Keep missions up-to-date, then apply mission progress for this event
  await ensureActiveMissions(userId, occurredAt);
  const missionDelta = await applyMissionProgressFromEvent(userId, event, occurredAt);

  // streak update (any meaningful event counts as "active")
  const { streak } = await applyStreakActivity(userId, occurredAt);

  // xp
  const xpAward = await awardXp(userId, event.type, occurredAt);

  // mission completion xp (if event completed a mission)
  if (missionDelta?.completedMissionIds?.length) {
    await awardXp(userId, "mission_completed", occurredAt);
  }

  // achievements
  const achievements = await evaluateAchievements(userId, streak);

  // Small bonus for streak milestones
  if ([3, 7, 14, 30].includes(streak.current)) {
    await awardXp(userId, "streak_milestone", occurredAt);
  }

  const activeMissions = await Mission.find({ userId, status: "active" })
    .sort({ scope: 1, generatedAt: -1 })
    .lean();

  return {
    streak,
    xpAward,
    achievements,
    missionDelta,
    activeMissions,
  };
}

