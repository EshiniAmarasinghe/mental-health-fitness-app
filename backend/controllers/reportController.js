// controllers/reportController.js
const reportService = require("../services/reportService");
const Goal = require("../models/Goal");
const AppError = require("../utils/AppError");

// ── Teammate's report controllers (fixed) ────────────────────────────────────

exports.getMoodReport = async (req, res, next) => {
  try {
    const { period } = req.query;
    const report = await reportService.getMoodReport(req.user._id, period);
    res.status(200).json({ success: true, report });
  } catch (err) {
    next(err); // fixed: was res.status(500) inline
  }
};

exports.getWorkoutReport = async (req, res, next) => {
  try {
    const { period } = req.query;
    const report = await reportService.getWorkoutReport(req.user._id, period);
    res.status(200).json({ success: true, report });
  } catch (err) {
    next(err);
  }
};

exports.getDietReport = async (req, res, next) => {
  try {
    const { period } = req.query;
    const report = await reportService.getDietReport(req.user._id, period);
    res.status(200).json({ success: true, report });
  } catch (err) {
    next(err);
  }
};

exports.getDashboardSummary = async (req, res, next) => {
  try {
    const summary = await reportService.getDashboardSummary(req.user._id);
    res.status(200).json({ success: true, summary });
  } catch (err) {
    next(err);
  }
};

// ── Your Goal-based report controllers (from previous integration) ────────────

exports.getWeeklyReport = async (req, res, next) => {
  try {
    const userId = req.user._id;

    let weekStart = req.query.start
      ? new Date(req.query.start)
      : (() => {
          const d = new Date();
          d.setDate(d.getDate() - d.getDay() - 6);
          d.setHours(0, 0, 0, 0);
          return d;
        })();

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const goal = await Goal.findOne({ user: userId });
    if (!goal)
      return next(new AppError("No goals found — set your goals first", 404));

    const snapshot = await goal.generateWeeklySnapshot(weekStart, weekEnd);
    await goal.save();

    res.status(200).json({
      success: true,
      report: {
        period: { weekStart, weekEnd },
        snapshot,
        lifetimeTotals: goal.lifetimeTotals,
        goalsReference: {
          dailyCalories: goal.dailyCalories,
          workoutFrequency: goal.workoutFrequency,
          sleepHours: goal.sleepHours,
          targetWeight: goal.targetWeight,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getReportHistory = async (req, res, next) => {
  try {
    const goal = await Goal.findOne({ user: req.user._id }).select(
      "weeklySnapshots lifetimeTotals lastReportGeneratedAt",
    );
    if (!goal) return next(new AppError("No goals found", 404));
    res.status(200).json({ success: true, ...goal.toObject() });
  } catch (err) {
    next(err);
  }
};
