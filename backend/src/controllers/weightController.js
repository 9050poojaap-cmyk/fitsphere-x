import { z } from "zod";
import { WeightLog } from "../models/WeightLog.js";
import { recordEvent } from "../services/gamificationService.js";
import { computeWeeklyDisciplineScore } from "../services/disciplineService.js";

export const createWeightSchema = z.object({
  weightKg: z.number().min(20).max(400),
  date: z.coerce.date(),
});

export async function listWeight(req, res) {
  const userId = req.user.id;
  const items = await WeightLog.find({ userId }).sort({ date: -1 }).limit(200).lean();
  res.json({ items });
}

export async function createWeight(req, res) {
  const userId = req.user.id;
  const log = await WeightLog.create({ userId, ...req.body });

  const gamification = await recordEvent(userId, { type: "weight_logged", occurredAt: log.date });
  const discipline = await computeWeeklyDisciplineScore(userId, new Date());

  res.status(201).json({ weightLog: log, gamification, discipline });
}

