// services/reportService.js
const mongoose = require("mongoose");
const Mood = require("../models/Mood");
const Workout = require("../models/Workout");
const Meal = require("../models/Meal");

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getStartOfWeek = () => {
  const date = new Date();
  const day = date.getDay() || 7; // treat Sunday as 7
  if (day !== 1) date.setHours(-24 * (day - 1)); // rewind to Monday
  date.setHours(0, 0, 0, 0);
  return date;
};

const getStartOfMonth = () => {
  const date = new Date();
  date.setDate(1);
  date.setHours(0, 0, 0, 0);
  return date;
};

const resolveStartDate = (period) =>
  period === "monthly" ? getStartOfMonth() : getStartOfWeek();

// Mood model uses moodType (string enum) — map to a numeric score for averaging
const MOOD_SCORE = {
  Excited: 5,
  Happy: 4,
  Calm: 3,
  Tired: 2,
  Sad: 1,
  Stress: 1,
  Angry: 0,
};

// ─── Service ──────────────────────────────────────────────────────────────────

class ReportService {
  // GET /api/reports/mood?period=weekly|monthly
  async getMoodReport(userId, period = "weekly") {
    const startDate = resolveStartDate(period);
    const objId = new mongoose.Types.ObjectId(userId);

    // Group by day-of-week, collect mood types
    const moodData = await Mood.aggregate([
      { $match: { userId: objId, date: { $gte: startDate } } },
      {
        $group: {
          _id: { $dayOfWeek: "$date" }, // 1=Sun … 7=Sat
          moodTypes: { $push: "$moodType" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // All raw mood entries for overall stats
    const allEntries = await Mood.find(
      { userId: objId, date: { $gte: startDate } },
      { moodType: 1 },
    );

    // Frequency breakdown across the whole period
    const moodBreakdown = {
      Happy: 0,
      Sad: 0,
      Stress: 0,
      Angry: 0,
      Calm: 0,
      Tired: 0,
      Excited: 0,
    };
    allEntries.forEach(({ moodType }) => {
      if (moodBreakdown[moodType] !== undefined) moodBreakdown[moodType]++;
    });

    // Dominant mood
    const dominantMood =
      Object.entries(moodBreakdown).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

    // Average mood score (numeric) for the period
    const scores = allEntries.map(({ moodType }) => MOOD_SCORE[moodType] ?? 0);
    const avgScore = scores.length
      ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)
      : "0.0";

    // Chart data — one bar per day that had entries
    const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const chartData = moodData.length
      ? {
          labels: moodData.map((d) => DAY_LABELS[d._id - 1]),
          // average numeric score per day
          data: moodData.map((d) => {
            const dayScores = d.moodTypes.map((t) => MOOD_SCORE[t] ?? 0);
            return +(
              dayScores.reduce((a, b) => a + b, 0) / dayScores.length
            ).toFixed(1);
          }),
        }
      : null;

    return {
      period,
      chartData,
      dominantMood,
      moodBreakdown,
      averageMoodScore: avgScore, // 0–5 numeric scale
      totalLogs: allEntries.length,
    };
  }

  // GET /api/reports/workout?period=weekly|monthly
  async getWorkoutReport(userId, period = "weekly") {
    const startDate = resolveStartDate(period);
    const objId = new mongoose.Types.ObjectId(userId);

    const [summary] = await Workout.aggregate([
      { $match: { userId: objId, date: { $gte: startDate } } },
      {
        $group: {
          _id: null,
          totalDuration: { $sum: "$duration" },
          totalCalories: { $sum: "$caloriesBurned" },
          count: { $sum: 1 },
          exercises: { $addToSet: "$exerciseName" }, // unique exercise names
        },
      },
    ]);

    // Per-day breakdown for charting
    const daily = await Workout.aggregate([
      { $match: { userId: objId, date: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          duration: { $sum: "$duration" },
          calories: { $sum: "$caloriesBurned" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return {
      period,
      totalDuration: summary?.totalDuration ?? 0,
      totalCalories: summary?.totalCalories ?? 0,
      totalWorkouts: summary?.count ?? 0,
      uniqueExercises: summary?.exercises ?? [],
      dailyBreakdown: daily, // [{_id: "2025-01-06", duration, calories, count}]
    };
  }

  // GET /api/reports/diet?period=weekly|monthly
  async getDietReport(userId, period = "weekly") {
    const startDate = resolveStartDate(period);
    const objId = new mongoose.Types.ObjectId(userId);

    // Group by mealType (breakfast/lunch/dinner/snack) — NOT category
    const byMealType = await Meal.aggregate([
      { $match: { userId: objId, date: { $gte: startDate } } },
      {
        $group: {
          _id: "$mealType", // fixed: was "$category"
          totalCalories: { $sum: "$calories" },
          totalProtein: { $sum: "$protein" },
          totalCarbs: { $sum: "$carbs" },
          totalFat: { $sum: "$fat" },
          count: { $sum: 1 },
        },
      },
      { $sort: { totalCalories: -1 } },
    ]);

    // Overall totals
    const totals = byMealType.reduce(
      (acc, row) => {
        acc.calories += row.totalCalories;
        acc.protein += row.totalProtein;
        acc.carbs += row.totalCarbs;
        acc.fat += row.totalFat;
        acc.meals += row.count;
        return acc;
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0, meals: 0 },
    );

    // Per-day calorie chart
    const daily = await Meal.aggregate([
      { $match: { userId: objId, date: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          calories: { $sum: "$calories" },
          meals: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return {
      period,
      totals, // {calories, protein, carbs, fat, meals}
      mealTypeBreakdown: byMealType, // per breakfast/lunch/dinner/snack
      dailyBreakdown: daily, // per day for charting
    };
  }

  // GET /api/reports/dashboard
  async getDashboardSummary(userId) {
    const [mood, workout, diet] = await Promise.all([
      this.getMoodReport(userId, "weekly"),
      this.getWorkoutReport(userId, "weekly"),
      this.getDietReport(userId, "weekly"),
    ]);

    return {
      mood: {
        dominantMood: mood.dominantMood,
        averageMoodScore: mood.averageMoodScore,
        logs: mood.totalLogs,
        breakdown: mood.moodBreakdown,
      },
      workout: {
        totalDuration: workout.totalDuration,
        totalCalories: workout.totalCalories,
        totalWorkouts: workout.totalWorkouts,
      },
      diet: {
        totalCalories: diet.totals.calories,
        totalProtein: diet.totals.protein,
        totalCarbs: diet.totals.carbs,
        totalFat: diet.totals.fat,
        totalMeals: diet.totals.meals,
      },
    };
  }
}

module.exports = new ReportService();
