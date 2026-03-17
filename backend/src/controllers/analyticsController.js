import { Workout } from "../models/Workout.js";
import { DietLog } from "../models/DietLog.js";
import { WeightLog } from "../models/WeightLog.js";
import { Achievement } from "../models/Achievement.js";
import { DisciplineScore } from "../models/DisciplineScore.js";
import { Streak } from "../models/Streak.js";
import { detectBehaviorPatterns, generateSmartRecommendations } from "../services/insightsService.js";
import { computeWeeklyDisciplineScore } from "../services/disciplineService.js";
import { isoWeekKey } from "../utils/week.js";
import { toDateOnlyKey } from "../utils/date.js";

function startOfUtcDay(d) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

function addUtcDays(d, n) {
  const x = new Date(d);
  x.setUTCDate(x.getUTCDate() + n);
  return x;
}

function weekKeysBack(now, count = 8) {
  const keys = [];
  const start = startOfUtcDay(now);
  for (let i = count - 1; i >= 0; i--) {
    const d = addUtcDays(start, -7 * i);
    keys.push(isoWeekKey(d));
  }
  return keys;
}

function computeStreakSeriesFromActiveDays(activeDateKeys, days = 30, now = new Date()) {
  const today = startOfUtcDay(now);
  const set = new Set(activeDateKeys);
  const series = [];
  let running = 0;
  for (let i = days - 1; i >= 0; i--) {
    const d = addUtcDays(today, -i);
    const key = toDateOnlyKey(d);
    if (set.has(key)) running += 1;
    else running = 0;
    series.push({ dateKey: key, streak: running, active: set.has(key) });
  }
  return series;
}

export async function getAnalytics(req, res) {
  const userId = req.user.id;
  const now = new Date();

  // Make sure discipline is computed for current week so trend doesn't have holes
  await computeWeeklyDisciplineScore(userId, now);

  const since30 = addUtcDays(now, -30);
  const since60 = addUtcDays(now, -60);
  const since14 = addUtcDays(now, -14);

  const [workouts30, meals30, weights60, achievements, streak, disciplineTrendDocs] = await Promise.all([
    Workout.find({ userId, date: { $gte: since30, $lte: now } }).sort({ date: 1 }).lean(),
    DietLog.find({ userId, mealTime: { $gte: since30, $lte: now } }).sort({ mealTime: 1 }).lean(),
    WeightLog.find({ userId, date: { $gte: since60, $lte: now } }).sort({ date: 1 }).lean(),
    Achievement.find({ userId }).sort({ unlockedAt: -1 }).limit(30).lean(),
    Streak.findOne({ userId }).lean(),
    DisciplineScore.find({ userId, weekKey: { $in: weekKeysBack(now, 10) } }).lean(),
  ]);

  // Weight trend chart
  const weightTrend = weights60.map((w) => ({ date: w.date, weightKg: w.weightKg }));

  // Weekly workout frequency (last 8 ISO weeks)
  const wkKeys = weekKeysBack(now, 8);
  const workoutFreqMap = new Map(wkKeys.map((k) => [k, 0]));
  workouts30.forEach((w) => {
    const k = isoWeekKey(new Date(w.date));
    if (workoutFreqMap.has(k)) workoutFreqMap.set(k, (workoutFreqMap.get(k) || 0) + 1);
  });
  const weeklyWorkoutFrequency = wkKeys.map((k) => ({ weekKey: k, workouts: workoutFreqMap.get(k) || 0 }));

  // Calorie intake vs burn (last 14 days)
  const dayKeys14 = [];
  const start14 = startOfUtcDay(since14);
  for (let i = 0; i < 14; i++) dayKeys14.push(toDateOnlyKey(addUtcDays(start14, i)));
  const intakeMap = new Map(dayKeys14.map((k) => [k, 0]));
  const burnMap = new Map(dayKeys14.map((k) => [k, 0]));
  meals30.forEach((m) => {
    if (m.mealTime < since14) return;
    const k = toDateOnlyKey(new Date(m.mealTime));
    if (intakeMap.has(k)) intakeMap.set(k, (intakeMap.get(k) || 0) + (Number(m.calories) || 0));
  });
  workouts30.forEach((w) => {
    if (w.date < since14) return;
    const k = toDateOnlyKey(new Date(w.date));
    if (burnMap.has(k)) burnMap.set(k, (burnMap.get(k) || 0) + (Number(w.caloriesBurned) || 0));
  });
  const calorieIntakeVsBurn = dayKeys14.map((k) => ({
    dateKey: k,
    intake: Math.round(intakeMap.get(k) || 0),
    burned: Math.round(burnMap.get(k) || 0),
  }));

  // Streak progression series (derived from active days)
  const activeDays = new Set([
    ...workouts30.map((w) => toDateOnlyKey(new Date(w.date))),
    ...meals30.map((m) => toDateOnlyKey(new Date(m.mealTime))),
    ...weights60.filter((x) => x.date >= since30).map((x) => toDateOnlyKey(new Date(x.date))),
  ]);
  const streakProgression = computeStreakSeriesFromActiveDays([...activeDays], 30, now);

  // Discipline score trend (last 8 weeks)
  const disciplineMap = new Map(disciplineTrendDocs.map((d) => [d.weekKey, d]));
  const disciplineScoreTrend = wkKeys.map((k) => ({
    weekKey: k,
    score: disciplineMap.get(k)?.score ?? null,
  }));

  // Activity timeline (recent 25 items)
  const timeline = [
    ...workouts30.slice(-30).map((w) => ({
      type: "workout",
      at: w.date,
      title: `${w.workoutType} • ${w.durationMin} min`,
      subtitle: `${w.intensityLevel} • ${w.caloriesBurned || 0} kcal`,
      meta: { id: String(w._id) },
    })),
    ...meals30.slice(-30).map((m) => ({
      type: "meal",
      at: m.mealTime,
      title: `${m.mealType} • ${m.foodName}`,
      subtitle: `${m.calories} kcal`,
      meta: { id: String(m._id) },
    })),
    ...weights60.slice(-30).map((w) => ({
      type: "weight",
      at: w.date,
      title: `Weight update`,
      subtitle: `${w.weightKg} kg`,
      meta: { id: String(w._id) },
    })),
    ...achievements.map((a) => ({
      type: "achievement",
      at: a.unlockedAt,
      title: a.title,
      subtitle: a.description,
      meta: { key: a.key },
    })),
  ]
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, 25);

  const [behaviorInsights, smartSuggestions] = await Promise.all([
    detectBehaviorPatterns(userId, now),
    generateSmartRecommendations(userId, now),
  ]);

  res.json({
    charts: {
      weightTrend,
      weeklyWorkoutFrequency,
      calorieIntakeVsBurn,
      streakProgression,
      disciplineScoreTrend,
    },
    timeline,
    insights: behaviorInsights,
    suggestions: smartSuggestions,
    snapshot: {
      streak: streak || null,
      lastComputedWeekKey: isoWeekKey(now),
    },
  });
}

