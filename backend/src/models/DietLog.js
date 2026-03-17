import mongoose from "mongoose";

const DietLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true, required: true },
    mealType: { type: String, enum: ["breakfast", "lunch", "dinner", "snack"], required: true },
    foodName: { type: String, required: true, trim: true, maxlength: 120 },
    calories: { type: Number, required: true, min: 0, max: 5000 },
    protein: { type: Number, min: 0, max: 500, default: 0 },
    carbs: { type: Number, min: 0, max: 800, default: 0 },
    fats: { type: Number, min: 0, max: 300, default: 0 },
    mealTime: { type: Date, required: true },
  },
  { timestamps: true }
);

DietLogSchema.index({ userId: 1, mealTime: -1 });

export const DietLog = mongoose.model("DietLog", DietLogSchema);

