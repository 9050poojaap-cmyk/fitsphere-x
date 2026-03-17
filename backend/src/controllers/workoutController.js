import mongoose from "mongoose";
import { z } from "zod";
import { Workout } from "../models/Workout.js";
import { estimateWorkoutCalories } from "../utils/calculations.js";
import { recordEvent } from "../services/gamificationService.js";
import { computeWeeklyDisciplineScore } from "../services/disciplineService.js";

export const createWorkoutSchema = z.object({
  workoutType: z.string().min(2).max(64),
  durationMin: z.number().int().min(1).max(600),
  intensityLevel: z.enum(["low", "medium", "high"]).default("medium"),
  caloriesBurned: z.number().min(0).max(10000).optional(),
  notes: z.string().max(800).optional().default(""),
  date: z.coerce.date(),
});

export const updateWorkoutSchema = createWorkoutSchema.partial().extend({
  date: z.coerce.date().optional(),
});

export async function listWorkouts(req, res) {
  const userId = req.user.id;
  const items = await Workout.find({ userId }).sort({ date: -1 }).limit(200).lean();
  res.json({ items });
}

export async function createWorkout(req, res) {
  const userId = req.user.id;
  const input = req.body;

  const caloriesBurned =
    typeof input.caloriesBurned === "number"
      ? input.caloriesBurned
      : estimateWorkoutCalories({ durationMin: input.durationMin, intensityLevel: input.intensityLevel });

  const workout = await Workout.create({
    userId,
    ...input,
    caloriesBurned,
  });

  const gamification = await recordEvent(userId, {
    type: "workout_logged",
    occurredAt: workout.date,
    caloriesBurned: workout.caloriesBurned,
  });
  const discipline = await computeWeeklyDisciplineScore(userId, new Date());

  res.status(201).json({ workout, gamification, discipline });
}

export async function updateWorkout(req, res) {
  const userId = req.user.id;
  const id = req.params.id;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "Invalid id" });

  const updated = await Workout.findOneAndUpdate({ _id: id, userId }, { $set: req.body }, { new: true }).lean();
  if (!updated) return res.status(404).json({ message: "Workout not found" });
  res.json({ workout: updated });
}

export async function deleteWorkout(req, res) {
  const userId = req.user.id;
  const id = req.params.id;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "Invalid id" });

  const deleted = await Workout.findOneAndDelete({ _id: id, userId }).lean();
  if (!deleted) return res.status(404).json({ message: "Workout not found" });
  res.json({ ok: true });
}

