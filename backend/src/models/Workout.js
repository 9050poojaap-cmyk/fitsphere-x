import mongoose from "mongoose";

const WorkoutSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true, required: true },
    workoutType: { type: String, required: true, trim: true, maxlength: 64 },
    durationMin: { type: Number, required: true, min: 1, max: 600 },
    intensityLevel: { type: String, enum: ["low", "medium", "high"], default: "medium" },
    caloriesBurned: { type: Number, min: 0 },
    notes: { type: String, maxlength: 800, default: "" },
    date: { type: Date, required: true },
  },
  { timestamps: true }
);

WorkoutSchema.index({ userId: 1, date: -1 });

export const Workout = mongoose.model("Workout", WorkoutSchema);

