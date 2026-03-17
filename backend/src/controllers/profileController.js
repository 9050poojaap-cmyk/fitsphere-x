import { z } from "zod";
import { HealthProfile } from "../models/HealthProfile.js";
import { calculateBmiKgM, recommendedCalories } from "../utils/calculations.js";

export const upsertProfileSchema = z.object({
  age: z.number().int().min(10).max(120),
  heightCm: z.number().min(80).max(250),
  weightKg: z.number().min(20).max(400),
  gender: z.enum(["male", "female", "other"]),
  fitnessGoal: z.enum(["lose", "maintain", "gain"]),
  activityLevel: z.enum(["sedentary", "light", "moderate", "active"]),
});

export async function getProfile(req, res) {
  const userId = req.user.id;
  const profile = await HealthProfile.findOne({ userId }).lean();
  res.json({ profile: profile || null });
}

export async function upsertProfile(req, res) {
  const userId = req.user.id;
  const input = req.body;

  const bmi = calculateBmiKgM(input.weightKg, input.heightCm);
  const calories = recommendedCalories({
    age: input.age,
    heightCm: input.heightCm,
    weightKg: input.weightKg,
    gender: input.gender,
    activityLevel: input.activityLevel,
    fitnessGoal: input.fitnessGoal,
  });

  const profile = await HealthProfile.findOneAndUpdate(
    { userId },
    {
      ...input,
      bmi,
      recommendedDailyCalories: calories,
    },
    { upsert: true, new: true }
  ).lean();

  res.json({ profile });
}

