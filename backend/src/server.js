import dotenv from "dotenv";
dotenv.config();

import http from "http";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";

import { connectDb } from "./config/db.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { authRoutes } from "./routes/authRoutes.js";
import { profileRoutes } from "./routes/profileRoutes.js";
import { workoutRoutes } from "./routes/workoutRoutes.js";
import { dietRoutes } from "./routes/dietRoutes.js";
import { weightRoutes } from "./routes/weightRoutes.js";
import { gamificationRoutes } from "./routes/gamificationRoutes.js";
import { streakRoutes } from "./routes/streakRoutes.js";
import { analyticsRoutes } from "./routes/analyticsRoutes.js";

const app = express();
const server = http.createServer(app);

const PORT = Number(process.env.PORT || 5000);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const CLIENT_ORIGINS = CLIENT_ORIGIN.split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin(origin, cb) {
      // allow same-origin / server-to-server tools
      if (!origin) return cb(null, true);

      // explicit allow-list (comma-separated)
      if (CLIENT_ORIGINS.includes(origin)) return cb(null, true);

      // dev convenience: allow Vite port bumps without breaking auth
      if (process.env.NODE_ENV !== "production" && /^http:\/\/localhost:517\d$/.test(origin)) {
        return cb(null, true);
      }

      return cb(new Error("CORS blocked"), false);
    },
    credentials: true,
  })
);
app.use(morgan("dev"));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.get("/api/health", (req, res) => res.json({ ok: true, name: "FitSphere X API" }));

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/workouts", workoutRoutes);
app.use("/api/diet", dietRoutes);
app.use("/api/weight", weightRoutes);
app.use("/api/streak", streakRoutes);
app.use("/api/gamification", gamificationRoutes);
app.use("/api/analytics", analyticsRoutes);

app.use(notFound);
app.use(errorHandler);

server.on("error", (err) => {
  // eslint-disable-next-line no-console
  console.error("HTTP server error:", err?.code || err?.message || err);
  process.exit(1);
});

async function start() {
  await connectDb();
  await new Promise((resolve) => server.listen(PORT, resolve));
  // eslint-disable-next-line no-console
  console.log(`API listening on http://localhost:${PORT}`);
}

let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  // eslint-disable-next-line no-console
  console.log(`Shutting down (${signal})...`);

  await new Promise((resolve) => server.close(resolve));
  try {
    await mongoose.disconnect();
  } catch {
    // ignore
  }
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

await start();

