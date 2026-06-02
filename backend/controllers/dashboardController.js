const Meal = require("../models/Meal");
const Goal = require("../models/Goal");
const SleepSchedule = require("../models/SleepSchedule");

// GET /api/dashboard  — summary for the logged-in user
exports.getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Today's date range
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // Run queries in parallel
    const [todaysMeals, goals, sleepSchedules] = await Promise.all([
      Meal.find({ userId, date: { $gte: startOfDay, $lte: endOfDay } }),
      Goal.findOne({ user: userId }),
      SleepSchedule.find({ user: userId }).sort({ createdAt: 1 }),
    ]);

    // Nutrition totals for today
    const nutrition = todaysMeals.reduce(
      (acc, meal) => {
        acc.calories += meal.calories || 0;
        acc.protein += meal.protein || 0;
        acc.carbs += meal.carbs || 0;
        acc.fat += meal.fat || 0;
        return acc;
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0 },
    );

    res.status(200).json({
      success: true,
      dashboard: {
        today: {
          meals: todaysMeals.length,
          nutrition,
          // progress toward daily calorie goal if set
          calorieProgress: goals?.dailyCalories
            ? Math.round((nutrition.calories / goals.dailyCalories) * 100)
            : null,
        },
        goals: goals || null,
        sleepSchedules: sleepSchedules || [],
        user: {
          name: req.user.fullName, // uses your virtual
          weight: req.user.weight,
          height: req.user.height,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};
