const mongoose = require("mongoose");

const sleepScheduleSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    bedHour: {
      type: Number,
      min: [0, "Bed hour must be 0-23.5"],
      max: [23.5, "Bed hour must be 0-23.5"],
      default: 23,
    },

    wakeHour: {
      type: Number,
      min: [0, "Wake hour must be 0-23.5"],
      max: [23.5, "Wake hour must be 0-23.5"],
      default: 6,
    },

    sleepGoal: {
      type: Number,
      min: [1, "Sleep goal must be at least 1 hour"],
      max: [12, "Sleep goal cannot exceed 12 hours"],
      default: 7,
    },

    activeDays: {
      type: [Number],
      default: [0, 1, 2, 3, 4, 5, 6],
    },

    alarm: {
      type: Boolean,
      default: false,
    },

    windDown: {
      type: Number,
      min: [0, "Wind down must be 0-120 minutes"],
      max: [120, "Wind down must be 0-120 minutes"],
      default: 60, // minutes
    },

    reminders: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("SleepSchedule", sleepScheduleSchema);
