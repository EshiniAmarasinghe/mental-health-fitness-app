const mongoose = require("mongoose");

const moodSchema = new mongoose.Schema(
  {
    moodType: {
      type: String,
      required: [true, "Mood type is required"],
      trim: true,
      enum: ["Happy", "Sad", "Stress", "Angry", "Calm", "Tired", "Excited"],
    },
    note: {
      type: String,
      trim: true,
      maxlength: [300, "Note cannot be longer than 300 characters"],
      default: "",
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
      default: Date.now,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
      index: true,
    },
  },
  { timestamps: true },
);

moodSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model("Mood", moodSchema);
