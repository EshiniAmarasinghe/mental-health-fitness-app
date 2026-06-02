const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  createMeal,
  getMeals,
  getMealById,
  updateMeal,
  deleteMeal,
} = require("../controllers/mealController");

router.use(protect); // all meal routes require auth

router.route("/").get(getMeals).post(createMeal);
router.route("/:id").get(getMealById).put(updateMeal).delete(deleteMeal);

module.exports = router;