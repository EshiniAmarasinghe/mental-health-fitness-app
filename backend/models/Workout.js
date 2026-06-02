const mongoose = require("mongoose");

const workoutSchema = new mongoose.Schema({
  exerciseName: {
    type: String,
    required: true,
  },
  duration: {
    type: Number,
    required: true,
  },
  caloriesBurned: {
    type: Number,
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "User is required"],
    index: true,
  },
});

module.exports = mongoose.model("Workout", workoutSchema);
