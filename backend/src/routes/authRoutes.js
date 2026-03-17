import { Router } from "express";
import { validateBody } from "../middleware/validate.js";
import { login, loginSchema, register, registerSchema } from "../controllers/authController.js";

export const authRoutes = Router();

authRoutes.post("/register", validateBody(registerSchema), register);
authRoutes.post("/login", validateBody(loginSchema), login);

