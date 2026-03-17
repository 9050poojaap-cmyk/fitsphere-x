import { z } from "zod";
import { DietLog } from "../models/DietLog.js";
import { recordEvent } from "../services/gamificationService.js";
import { computeWeeklyDisciplineScore } from "../services/disciplineService.js";

export const createDietSchema = z.object({
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]),
  foodName: z.string().min(2).max(120),
  calories: z.number().min(0).max(5000),
  protein: z.number().min(0).max(500).optional().default(0),
  carbs: z.number().min(0).max(800).optional().default(0),
  fats: z.number().min(0).max(300).optional().default(0),
  mealTime: z.coerce.date(),
});

export async function listDiet(req, res) {
  const userId = req.user.id;
  const items = await DietLog.find({ userId }).sort({ mealTime: -1 }).limit(300).lean();
  res.json({ items });
}

export async function createDiet(req, res) {
  const userId = req.user.id;
  const log = await DietLog.create({ userId, ...req.body });

  const gamification = await recordEvent(userId, { type: "meal_logged", occurredAt: log.mealTime });
  const discipline = await computeWeeklyDisciplineScore(userId, new Date());

  res.status(201).json({ dietLog: log, gamification, discipline });
}

