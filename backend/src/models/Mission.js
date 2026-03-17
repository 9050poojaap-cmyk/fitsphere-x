import mongoose from "mongoose";

const MissionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true, required: true },
    scope: { type: String, enum: ["daily", "weekly"], required: true },
    key: { type: String, required: true }, // stable template id
    title: { type: String, required: true },
    description: { type: String, required: true },
    target: { type: Number, required: true, min: 1 },
    progress: { type: Number, default: 0, min: 0 },
    metric: { type: String, required: true }, // workouts | calories_burned | meals_logged | ...
    status: { type: String, enum: ["active", "completed", "expired"], default: "active" },
    periodKey: { type: String, required: true }, // YYYY-MM-DD for daily, YYYY-Www for weekly
    generatedAt: { type: Date, required: true },
    completedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

MissionSchema.index({ userId: 1, scope: 1, periodKey: 1, key: 1 }, { unique: true });

export const Mission = mongoose.model("Mission", MissionSchema);

