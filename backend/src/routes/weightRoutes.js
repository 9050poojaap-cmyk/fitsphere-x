import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { validateBody } from "../middleware/validate.js";
import { createWeight, createWeightSchema, listWeight } from "../controllers/weightController.js";

export const weightRoutes = Router();

weightRoutes.get("/", requireAuth, listWeight);
weightRoutes.post("/", requireAuth, validateBody(createWeightSchema), createWeight);

