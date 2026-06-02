const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      unique: true,
      default: null,
    },

    name: {
      type: String,
      trim: true,
      maxlength: [50, "Name cannot exceed 50 characters"],
      default: "",
    },

    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot exceed 5"],
    },

    category: {
      type: String,
      enum: ["general", "design", "performance", "features", "bugs"],
      default: "general",
    },

    message: {
      type: String,
      required: [true, "Feedback message is required"],
      trim: true,
      minlength: [1, "Message cannot be empty"],
      maxlength: [500, "Message cannot exceed 500 characters"],
    },

    appVersion: {
      type: String,
      default: "",
    },

    platform: {
      type: String,
      enum: ["ios", "android", "web", ""],
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Feedback", feedbackSchema);
