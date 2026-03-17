import mongoose from "mongoose";

const XpProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true, index: true, required: true },
    xp: { type: Number, default: 0, min: 0 },
    level: { type: Number, default: 1, min: 1 },
  },
  { timestamps: true }
);

export const XpProfile = mongoose.model("XpProfile", XpProfileSchema);

