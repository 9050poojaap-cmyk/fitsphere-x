import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { validateBody } from "../middleware/validate.js";
import { createDiet, createDietSchema, listDiet } from "../controllers/dietController.js";

export const dietRoutes = Router();

dietRoutes.get("/", requireAuth, listDiet);
dietRoutes.post("/", requireAuth, validateBody(createDietSchema), createDiet);

