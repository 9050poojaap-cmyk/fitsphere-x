import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";

import { User } from "../models/User.js";
import { Streak } from "../models/Streak.js";
import { XpProfile } from "../models/XpProfile.js";

export const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email().max(200),
  password: z.string().min(8).max(72),
});

export const loginSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(8).max(72),
});

function signToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("Missing JWT_SECRET");
  return jwt.sign({ sub: userId }, secret, { expiresIn: "7d" });
}

export async function register(req, res) {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email }).lean();
  if (existing) return res.status(409).json({ message: "Email already in use" });

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });

  // Create initial gamification primitives
  await Promise.allSettled([
    Streak.create({ userId: user._id, current: 0, longest: 0, freezesRemaining: 1 }),
    XpProfile.create({ userId: user._id, xp: 0, level: 1 }),
  ]);

  const token = signToken(String(user._id));
  res.status(201).json({
    token,
    user: { id: String(user._id), name: user.name, email: user.email, createdAt: user.createdAt },
  });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  const token = signToken(String(user._id));
  res.json({
    token,
    user: { id: String(user._id), name: user.name, email: user.email, createdAt: user.createdAt },
  });
}

