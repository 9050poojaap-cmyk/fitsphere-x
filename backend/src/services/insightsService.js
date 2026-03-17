import { Workout } from "../models/Workout.js";
import { DietLog } from "../models/DietLog.js";
import { HealthProfile } from "../models/HealthProfile.js";
import { Streak } from "../models/Streak.js";
import { toDateOnlyKey } from "../utils/date.js";

function weekdayNameUtc(d) {
  return ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d.getUTCDay()];
}

export async function detectBehaviorPatterns(userId, now = new Date()) {
  const since = new Date(now);
  since.setUTCDate(since.getUTCDate() - 28);

  const workouts = await Workout.find({ userId, date: { $gte: since, $lte: now } })
    .select("date")
    .lean();

  const byWeekday = new Map(); // 0..6
  for (let i = 0; i < 7; i++) byWeekday.set(i, 0);
  workouts.forEach((w) => byWeekday.set(new Date(w.date).getUTCDay(), (byWeekday.get(new Date(w.date).getUTCDay()) || 0) + 1));

  const minDay = [...byWeekday.entries()].sort((a, b) => a[1] - b[1])[0];
  const insights = [];
  if (workouts.length >= 6 && minDay && minDay[1] === 0) {
    insights.push(`You tend to skip workouts on ${weekdayNameUtc(new Date(Date.UTC(2020, 0, 5 + minDay[0])))}.`);
  }

  // Drop-off detection after a 3-day streak: find 3 consecutive active days followed by a 2+ day gap.
  const activeKeys = new Set(workouts.map((w) => toDateOnlyKey(w.date)));
  const ordered = [...activeKeys].sort(); // YYYY-MM-DD sorts lexicographically
  for (let i = 0; i < ordered.length - 3; i++) {
    const a = new Date(`${ordered[i]}T00:00:00.000Z`);
    const b = new Date(`${ordered[i + 1]}T00:00:00.000Z`);
    const c = new Date(`${ordered[i + 2]}T00:00:00.000Z`);
    const d = new Date(`${ordered[i + 3]}T00:00:00.000Z`);
    const is3 =
      (b - a) / 86400000 === 1 &&
      (c - b) / 86400000 === 1;
    const gapAfter = (d - c) / 86400000;
    if (is3 && gapAfter >= 2) {
      insights.push("Your activity often drops after a 3-day streak. Plan a lighter recovery workout to stay consistent.");
      break;
    }
  }

  const streak = await Streak.findOne({ userId }).lean();
  if ((streak?.current || 0) >= 5) {
    insights.push("You’re on a strong streak—keep it alive with a small win today (even a 15-min session counts).");
  }

  return insights.slice(0, 5);
}

export async function generateSmartRecommendations(userId, now = new Date()) {
  const profile = await HealthProfile.findOne({ userId }).lean();
  const streak = await Streak.findOne({ userId }).lean();

  const since = new Date(now);
  since.setUTCDate(since.getUTCDate() - 7);

  const [workouts, meals] = await Promise.all([
    Workout.find({ userId, date: { $gte: since, $lte: now } }).select("caloriesBurned date").lean(),
    DietLog.find({ userId, mealTime: { $gte: since, $lte: now } }).select("calories mealTime").lean(),
  ]);

  const burned = workouts.reduce((s, w) => s + (Number(w.caloriesBurned) || 0), 0);
  const intake = meals.reduce((s, m) => s + (Number(m.calories) || 0), 0);

  const suggestions = [];
  if (profile?.recommendedDailyCalories) {
    const targetWeek = profile.recommendedDailyCalories * 7;
    const diff = intake - targetWeek;
    if (profile.fitnessGoal === "lose" && diff > 800) {
      suggestions.push("Your weekly intake is above your cut target. Try swapping one snack for a high-protein option.");
    }
    if (profile.fitnessGoal === "gain" && diff < -800) {
      suggestions.push("You’re under your weekly surplus target. Add one calorie-dense meal to support muscle gain.");
    }
  }

  if (burned > 0 && intake > 0) {
    if (burned > intake * 0.5) {
      suggestions.push("Great energy output this week. Prioritize recovery (sleep + protein) to keep performance climbing.");
    }
  }

  if ((streak?.current || 0) <= 1) {
    suggestions.push("Start small: log one workout today to kick off your streak and unlock easier missions.");
  } else if ((streak?.current || 0) >= 6) {
    suggestions.push("You’re close to a 7-day milestone. A short session today will secure it.");
  }

  if (workouts.length < 2) {
    suggestions.push("Your weekly workout frequency is low. Two short sessions can meaningfully improve your discipline score.");
  }

  return suggestions.slice(0, 5);
}

