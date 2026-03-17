import { DisciplineScore } from "../models/DisciplineScore.js";
import { Workout } from "../models/Workout.js";
import { DietLog } from "../models/DietLog.js";
import { WeightLog } from "../models/WeightLog.js";
import { Streak } from "../models/Streak.js";
import { isoWeekKey } from "../utils/week.js";
import { toDateOnlyKey } from "../utils/date.js";

function startOfIsoWeekUtc(d) {
  const date = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = date.getUTCDay() || 7; // Mon=1..Sun=7
  date.setUTCDate(date.getUTCDate() - (day - 1));
  return date;
}

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

export async function computeWeeklyDisciplineScore(userId, now = new Date()) {
  const wk = isoWeekKey(now);
  const start = startOfIsoWeekUtc(now);
  const end = new Date(now);

  const [workouts, meals, weights, streak] = await Promise.all([
    Workout.find({ userId, date: { $gte: start, $lte: end } }).select("date").lean(),
    DietLog.find({ userId, mealTime: { $gte: start, $lte: end } }).select("mealTime").lean(),
    WeightLog.find({ userId, date: { $gte: start, $lte: end } }).select("date").lean(),
    Streak.findOne({ userId }).lean(),
  ]);

  const workoutDays = new Set(workouts.map((w) => toDateOnlyKey(w.date)));
  const mealDays = new Set(meals.map((m) => toDateOnlyKey(m.mealTime)));
  const weightDays = new Set(weights.map((w) => toDateOnlyKey(w.date)));

  const activeDays = new Set([...workoutDays, ...mealDays, ...weightDays]);
  const missedDays = 7 - activeDays.size;

  const workoutConsistency = Math.round(clamp01(workoutDays.size / 3) * 100);
  const dietLogging = Math.round(clamp01(mealDays.size / 5) * 100);
  const streakFactor = Math.round(clamp01((streak?.current || 0) / 14) * 100);
  const missedDaysPenalty = Math.round(clamp01(missedDays / 4) * 100);

  // weighted score; penalty reduces score
  const scoreRaw =
    0.45 * workoutConsistency +
    0.25 * dietLogging +
    0.20 * streakFactor +
    0.10 * (100 - missedDaysPenalty);

  const score = Math.round(Math.max(0, Math.min(100, scoreRaw)));

  const doc = await DisciplineScore.findOneAndUpdate(
    { userId, weekKey: wk },
    {
      userId,
      weekKey: wk,
      score,
      breakdown: { workoutConsistency, dietLogging, streakFactor, missedDaysPenalty },
      computedAt: new Date(),
    },
    { upsert: true, new: true }
  ).lean();

  return doc;
}

