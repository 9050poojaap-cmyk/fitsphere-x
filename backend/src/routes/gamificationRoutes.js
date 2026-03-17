import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { getGamificationSummary } from "../controllers/gamificationController.js";

export const gamificationRoutes = Router();

gamificationRoutes.get("/summary", requireAuth, getGamificationSummary);

