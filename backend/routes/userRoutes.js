const express = require("express");
const router = express.Router();
const multer = require("multer");

const {
  getProfile,
  updateProfile,
  deleteAccount,
  getGoals,
  updateGoals,
  getSleepSchedule,
  updateSleepSchedule,
  deleteSleepSchedule,
  getAllUsers,
  getUserById,
  uploadProfilePhoto,
  deleteProfilePhoto,
} = require("../controllers/userController");

const { protect, restrictTo } = require("../middleware/authMiddleware");

const {
  updateProfileRules,
  goalsRules,
  sleepRules,
  validate,
} = require("../middleware/validationMiddleware");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB cap
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new AppError("Only image files are allowed", 400), false);
    }
    cb(null, true);
  },
});

// All routes below require authentication (authMiddleware)
router.use(protect);

// Profile
router
  .route("/profile")
  .get(getProfile)
  .put(updateProfileRules, validate, updateProfile)
  .delete(deleteAccount);

router
  .route("/profile/photo")
  .post(upload.single("photo"), uploadProfilePhoto)
  .delete(deleteProfilePhoto);
  
// Goals
router.route("/goals").get(getGoals).put(goalsRules, validate, updateGoals);

// Sleep Schedule
router
  .route("/sleep")
  .get(getSleepSchedule)
  .put(sleepRules, validate, updateSleepSchedule);

router.delete("/sleep/:id", deleteSleepSchedule);

// Admin
router.get("/", restrictTo("admin"), getAllUsers);
router.get("/:id", restrictTo("admin"), getUserById);

module.exports = router;
