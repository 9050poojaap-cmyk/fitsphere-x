import { Mission } from "../models/Mission.js";
import { Workout } from "../models/Workout.js";
import { DietLog } from "../models/DietLog.js";
import { toDateOnlyKey } from "../utils/date.js";
import { isoWeekKey } from "../utils/week.js";

function startOfUtcDay(d) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

function startOfUtcWeekIso(d) {
  const date = startOfUtcDay(d);
  const day = date.getUTCDay() || 7; // Mon=1..Sun=7
  date.setUTCDate(date.getUTCDate() - (day - 1));
  return date;
}

async function getUserActivityTier(userId, now) {
  const since = new Date(now);
  since.setUTCDate(since.getUTCDate() - 14);

  const workouts = await Workout.countDocuments({ userId, date: { $gte: since } });
  if (workouts <= 4) return "beginner";
  if (workouts <= 10) return "intermediate";
  return "active";
}

function dailyTemplates(tier) {
  if (tier === "beginner") {
    return [
      {
        key: "daily_workout_1",
        title: "Quick Win",
        description: "Complete 1 workout today.",
        metric: "workouts",
        target: 1,
      },
      {
        key: "daily_meals_2",
        title: "Mindful Eating",
        description: "Log 2 meals today.",
        metric: "meals_logged",
        target: 2,
      },
    ];
  }
  if (tier === "active") {
    return [
      {
        key: "daily_calories_burn_600",
        title: "High Output",
        description: "Burn 600 calories today.",
        metric: "calories_burned",
        target: 600,
      },
      {
        key: "daily_workout_2",
        title: "Double Session",
        description: "Complete 2 workouts today.",
        metric: "workouts",
        target: 2,
      },
    ];
  }
  return [
    {
      key: "daily_workout_1",
      title: "Stay Consistent",
      description: "Complete 1 workout today.",
      metric: "workouts",
      target: 1,
    },
    {
      key: "daily_calories_burn_400",
      title: "Energy Burn",
      description: "Burn 400 calories today.",
      metric: "calories_burned",
      target: 400,
    },
  ];
}

function weeklyTemplates(tier) {
  if (tier === "beginner") {
    return [
      {
        key: "weekly_workouts_2",
        title: "Build the Habit",
        description: "Complete 2 workouts this week.",
        metric: "workouts",
        target: 2,
      },
      {
        key: "weekly_meals_6",
        title: "Nutrition Streak",
        description: "Log meals on 3 days this week (6 meals total).",
        metric: "meals_logged",
        target: 6,
      },
    ];
  }
  if (tier === "active") {
    return [
      {
        key: "weekly_workouts_5",
        title: "Consistency Master",
        description: "Complete 5 workouts this week.",
        metric: "workouts",
        target: 5,
      },
      {
        key: "weekly_calories_burn_2500",
        title: "Calorie Crusher",
        description: "Burn 2500 calories this week.",
        metric: "calories_burned",
        target: 2500,
      },
    ];
  }
  return [
    {
      key: "weekly_workouts_3",
      title: "Weekly Momentum",
      description: "Complete 3 workouts this week.",
      metric: "workouts",
      target: 3,
    },
    {
      key: "weekly_meals_10",
      title: "Fuel Focus",
      description: "Log 10 meals this week.",
      metric: "meals_logged",
      target: 10,
    },
  ];
}

async function upsertMission({ userId, scope, periodKey, tpl, now }) {
  const existing = await Mission.findOne({ userId, scope, periodKey, key: tpl.key });
  if (existing) return existing;
  return await Mission.create({
    userId,
    scope,
    periodKey,
    key: tpl.key,
    title: tpl.title,
    description: tpl.description,
    target: tpl.target,
    progress: 0,
    metric: tpl.metric,
    status: "active",
    generatedAt: now,
  });
}

export async function ensureActiveMissions(userId, now = new Date()) {
  const dateKey = toDateOnlyKey(now);
  const weekKey = isoWeekKey(now);
  const tier = await getUserActivityTier(userId, now);

  // expire stale dailies (older than today)
  await Mission.updateMany(
    { userId, scope: "daily", status: "active", periodKey: { $ne: dateKey } },
    { $set: { status: "expired" } }
  );

  // expire stale weeklies (older than this week)
  await Mission.updateMany(
    { userId, scope: "weekly", status: "active", periodKey: { $ne: weekKey } },
    { $set: { status: "expired" } }
  );

  const [dTpl, wTpl] = [dailyTemplates(tier), weeklyTemplates(tier)];
  await Promise.all([
    ...dTpl.map((tpl) => upsertMission({ userId, scope: "daily", periodKey: dateKey, tpl, now })),
    ...wTpl.map((tpl) => upsertMission({ userId, scope: "weekly", periodKey: weekKey, tpl, now })),
  ]);
}

function eventMetrics(event) {
  if (event.type === "workout_logged") {
    return { workouts: 1, calories_burned: Number(event.caloriesBurned || 0) };
  }
  if (event.type === "meal_logged") {
    return { meals_logged: 1 };
  }
  if (event.type === "weight_logged") {
    return { weigh_ins: 1 };
  }
  return {};
}

export async function applyMissionProgressFromEvent(userId, event, occurredAt) {
  const now = occurredAt || new Date();
  const dateKey = toDateOnlyKey(now);
  const weekKey = isoWeekKey(now);
  const metrics = eventMetrics(event);

  const relevant = await Mission.find({
    userId,
    status: "active",
    $or: [
      { scope: "daily", periodKey: dateKey },
      { scope: "weekly", periodKey: weekKey },
    ],
  });

  const completedMissionIds = [];

  for (const m of relevant) {
    const inc = Number(metrics[m.metric] || 0);
    if (!inc) continue;
    m.progress = Math.min(m.target, (m.progress || 0) + inc);
    if (m.progress >= m.target && m.status === "active") {
      m.status = "completed";
      m.completedAt = now;
      completedMissionIds.push(String(m._id));
    }
    await m.save();
  }

  return { completedMissionIds };
}

export async function computeWeeklyMissionProgress(userId, now = new Date()) {
  const wk = isoWeekKey(now);
  const missions = await Mission.find({ userId, scope: "weekly", periodKey: wk }).lean();
  return missions;
}

export async function missionContextForInsights(userId, now = new Date()) {
  const tier = await getUserActivityTier(userId, now);
  const weekStart = startOfUtcWeekIso(now);
  const workouts = await Workout.countDocuments({ userId, date: { $gte: weekStart, $lte: now } });
  const meals = await DietLog.countDocuments({ userId, mealTime: { $gte: weekStart, $lte: now } });
  return { tier, weekStart, workouts, meals };
}

