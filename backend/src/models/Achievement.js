import mongoose from "mongoose";

const AchievementSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true, required: true },
    key: { type: String, required: true }, // e.g. first_workout
    title: { type: String, required: true },
    description: { type: String, required: true },
    unlockedAt: { type: Date, required: true },
    meta: { type: Object, default: {} },
  },
  { timestamps: true }
);

AchievementSchema.index({ userId: 1, key: 1 }, { unique: true });

export const Achievement = mongoose.model("Achievement", AchievementSchema);

