import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { validateBody } from "../middleware/validate.js";
import {
  createWorkout,
  createWorkoutSchema,
  deleteWorkout,
  listWorkouts,
  updateWorkout,
  updateWorkoutSchema,
} from "../controllers/workoutController.js";

export const workoutRoutes = Router();

workoutRoutes.get("/", requireAuth, listWorkouts);
workoutRoutes.post("/", requireAuth, validateBody(createWorkoutSchema), createWorkout);
workoutRoutes.put("/:id", requireAuth, validateBody(updateWorkoutSchema), updateWorkout);
workoutRoutes.delete("/:id", requireAuth, deleteWorkout);

