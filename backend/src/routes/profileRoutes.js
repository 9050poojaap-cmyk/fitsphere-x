import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { validateBody } from "../middleware/validate.js";
import { getProfile, upsertProfile, upsertProfileSchema } from "../controllers/profileController.js";

export const profileRoutes = Router();

profileRoutes.get("/", requireAuth, getProfile);
profileRoutes.put("/", requireAuth, validateBody(upsertProfileSchema), upsertProfile);

