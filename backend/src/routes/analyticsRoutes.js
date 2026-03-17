import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { getAnalytics } from "../controllers/analyticsController.js";

export const analyticsRoutes = Router();

analyticsRoutes.get("/", requireAuth, getAnalytics);

