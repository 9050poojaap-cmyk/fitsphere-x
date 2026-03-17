export function calculateBmiKgM(weightKg, heightCm) {
  const h = Number(heightCm) / 100;
  const w = Number(weightKg);
  if (!h || !w) return null;
  const bmi = w / (h * h);
  return Math.round(bmi * 10) / 10;
}

// Simple baseline calorie recommendation (Mifflin-St Jeor-ish) with coarse activity multipliers.
export function recommendedCalories({ age, heightCm, weightKg, gender, activityLevel, fitnessGoal }) {
  const a = Number(age);
  const h = Number(heightCm);
  const w = Number(weightKg);
  if (!a || !h || !w) return null;

  const g = String(gender || "").toLowerCase();
  const s = g === "male" ? 5 : g === "female" ? -161 : -78;
  const bmr = 10 * w + 6.25 * h - 5 * a + s;

  const mult =
    activityLevel === "sedentary"
      ? 1.2
      : activityLevel === "light"
        ? 1.375
        : activityLevel === "moderate"
          ? 1.55
          : activityLevel === "active"
            ? 1.725
            : 1.2;

  let tdee = bmr * mult;
  if (fitnessGoal === "lose") tdee -= 350;
  if (fitnessGoal === "gain") tdee += 250;

  return Math.max(1200, Math.round(tdee));
}

export function estimateWorkoutCalories({ durationMin, intensityLevel }) {
  const minutes = Math.max(0, Number(durationMin) || 0);
  const basePerMin =
    intensityLevel === "low" ? 5 : intensityLevel === "high" ? 11 : intensityLevel === "medium" ? 8 : 7;
  return Math.round(minutes * basePerMin);
}

