const Meal = require("../models/Meal");
const AppError = require("../utils/AppError");

// POST /api/meals  — log a new meal
exports.createMeal = async (req, res, next) => {
  try {
    const meal = await Meal.create({
      ...req.body,
      userId: req.user._id, // use _id — matches your authMiddleware
    });
    res.status(201).json({ success: true, meal });
  } catch (err) {
    next(err);
  }
};

// GET /api/meals  — all meals for the current user
exports.getMeals = async (req, res, next) => {
  try {
    const meals = await Meal.find({ userId: req.user._id }).sort({ date: -1 });
    res.status(200).json({ success: true, count: meals.length, meals });
  } catch (err) {
    next(err);
  }
};

// GET /api/meals/:id  — single meal
exports.getMealById = async (req, res, next) => {
  try {
    const meal = await Meal.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!meal) return next(new AppError("Meal not found", 404));
    res.status(200).json({ success: true, meal });
  } catch (err) {
    next(err);
  }
};

// PUT /api/meals/:id  — update a meal
exports.updateMeal = async (req, res, next) => {
  try {
    const meal = await Meal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: req.body },
      { new: true, runValidators: true },
    );
    if (!meal) return next(new AppError("Meal not found", 404));
    res.status(200).json({ success: true, meal });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/meals/:id
exports.deleteMeal = async (req, res, next) => {
  try {
    const meal = await Meal.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!meal) return next(new AppError("Meal not found", 404));
    res.status(200).json({ success: true, message: "Meal deleted" });
  } catch (err) {
    next(err);
  }
};
