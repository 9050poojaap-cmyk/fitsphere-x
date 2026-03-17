import mongoose from "mongoose";

const DisciplineScoreSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true, required: true },
    weekKey: { type: String, required: true }, // YYYY-Www
    score: { type: Number, required: true, min: 0, max: 100 },
    breakdown: {
      workoutConsistency: { type: Number, min: 0, max: 100, default: 0 },
      dietLogging: { type: Number, min: 0, max: 100, default: 0 },
      streakFactor: { type: Number, min: 0, max: 100, default: 0 },
      missedDaysPenalty: { type: Number, min: 0, max: 100, default: 0 }
    },
    computedAt: { type: Date, required: true }
  },
  { timestamps: true }
);

DisciplineScoreSchema.index({ userId: 1, weekKey: 1 }, { unique: true });

export const DisciplineScore = mongoose.model("DisciplineScore", DisciplineScoreSchema);

