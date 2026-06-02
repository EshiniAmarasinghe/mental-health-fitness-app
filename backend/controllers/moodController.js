const Mood = require("../models/Mood");

const createMood = async (req, res) => {
  try {
    const { moodType, note, date } = req.body;
    const mood = await Mood.create({
      moodType,
      note,
      date: date || new Date(),
      userId: req.user._id,
    });

    return res.status(201).json({
      message: "Mood entry created successfully",
      mood,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Failed to create mood entry",
      error: error.message,
    });
  }
};

const getMoods = async (req, res) => {
  try {
    const moods = await Mood.find({ userId: req.user._id }).sort({
      date: -1,
      createdAt: -1,
    });
    return res.status(200).json(moods);
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch mood history",
      error: error.message,
    });
  }
};

const updateMood = async (req, res) => {
  try {
    const { moodType, note, date } = req.body;
    const mood = await Mood.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { moodType, note, date },
      { new: true, runValidators: true },
    );

    if (!mood) {
      return res.status(404).json({ message: "Mood entry not found" });
    }

    return res.status(200).json({
      message: "Mood entry updated successfully",
      mood,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Failed to update mood entry",
      error: error.message,
    });
  }
};

const deleteMood = async (req, res) => {
  try {
    const mood = await Mood.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!mood) {
      return res.status(404).json({ message: "Mood entry not found" });
    }

    return res.status(200).json({ message: "Mood entry deleted successfully" });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete mood entry",
      error: error.message,
    });
  }
};

module.exports = { createMood, getMoods, updateMood, deleteMood };
