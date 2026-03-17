import mongoose from "mongoose";

const StreakSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true, index: true, required: true },
    current: { type: Number, default: 0, min: 0 },
    longest: { type: Number, default: 0, min: 0 },
    lastActiveDateKey: { type: String, default: null }, // YYYY-MM-DD (UTC)
    freezeAvailableAt: { type: Date, default: null }, // next time freeze replenishes
    freezesRemaining: { type: Number, default: 1, min: 0, max: 1 }
  },
  { timestamps: true }
);

export const Streak = mongoose.model("Streak", StreakSchema);

