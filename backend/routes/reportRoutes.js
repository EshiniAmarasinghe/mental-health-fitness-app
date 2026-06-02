// routes/reportRoutes.js
const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  getMoodReport,
  getWorkoutReport,
  getDietReport,
  getDashboardSummary,
  getWeeklyReport,
  getReportHistory,
} = require("../controllers/reportController");

router.use(protect);

router.get("/mood", getMoodReport);
router.get("/workout", getWorkoutReport);
router.get("/diet", getDietReport);

router.get("/dashboard", getDashboardSummary);

router.get("/weekly", getWeeklyReport);
router.get("/history", getReportHistory);

module.exports = router;
