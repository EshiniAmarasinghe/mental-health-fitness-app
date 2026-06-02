const mongoose = require("mongoose");

const goalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    fitnessGoals: {
      type: [String],
      enum: [
        "lose_weight",
        "build_muscle",
        "improve_cardio",
        "stay_active",
        "improve_mood",
        "better_sleep",
        "reduce_stress",
        "win_challenge",
      ],
      default: [],
    },

    activityLevel: {
      type: String,
      enum: ["sedentary", "light", "moderate", "active", "very_active", ""],
      default: "",
    },

    workoutFrequency: {
      type: String,
      default: "",
    },

    dietType: {
      type: String,
      enum: ["balanced", "vegetarian", "vegan", "keto", "paleo", "intermittent", ""],
      default: "",
    },

    targetWeight: {
      type: Number,
      min: [20, "Target weight must be at least 20 kg"],
      max: [300, "Target weight cannot exceed 300 kg"],
      default: null,
    },

    dailyCalories: {
      type: Number,
      min: [500, "Daily calories must be at least 500"],
      max: [10000, "Daily calories cannot exceed 10000"],
      default: null,
    },

    dailyWater: {
      type: String,
      default: "",
    },

    sleepHours: {
      type: String,
      default: "",
    },

    moodCheckIn: {
      type: String,
      enum: ["Daily", "Every 2 days", "Weekly", ""],
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Goal", goalSchema);