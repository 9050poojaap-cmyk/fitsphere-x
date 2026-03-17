import mongoose from "mongoose";

const WeightLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true, required: true },
    weightKg: { type: Number, required: true, min: 20, max: 400 },
    date: { type: Date, required: true },
  },
  { timestamps: true }
);

WeightLogSchema.index({ userId: 1, date: -1 });

export const WeightLog = mongoose.model("WeightLog", WeightLogSchema);

