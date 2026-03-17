import mongoose from "mongoose";

const HealthProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true, index: true, required: true },
    age: { type: Number, min: 10, max: 120 },
    heightCm: { type: Number, min: 80, max: 250 },
    weightKg: { type: Number, min: 20, max: 400 },
    gender: { type: String, enum: ["male", "female", "other"], default: "other" },
    fitnessGoal: { type: String, enum: ["lose", "maintain", "gain"], default: "maintain" },
    activityLevel: { type: String, enum: ["sedentary", "light", "moderate", "active"], default: "sedentary" },
    bmi: { type: Number },
    recommendedDailyCalories: { type: Number },
  },
  { timestamps: true }
);

export const HealthProfile = mongoose.model("HealthProfile", HealthProfileSchema);

