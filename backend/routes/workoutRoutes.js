const express = require("express");
const router = express.Router();
const controller = require("../controllers/workoutController");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.post("/", controller.addWorkout);
router.get("/", controller.getWorkouts);
router.put("/:id", controller.updateWorkout);
router.delete("/:id", controller.deleteWorkout);

module.exports = router;
