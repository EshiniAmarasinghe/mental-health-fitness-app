const express = require("express");
const router = express.Router();
const { body } = require("express-validator");

const {
  submitFeedback,
  getPublicFeedback,
  getMyFeedback,
  deleteMyFeedback,
  getAllFeedback,
  deleteFeedback,
} = require("../controllers/feedbackController");

const { protect, restrictTo } = require("../middleware/authMiddleware");
const { validate } = require("../middleware/validationMiddleware");

const feedbackRules = [
  body("rating")
    .notEmpty()
    .withMessage("Rating is required")
    .isInt({ min: 1, max: 5 })
    .withMessage("Rating must be 1–5"),
  body("message")
    .trim()
    .notEmpty()
    .withMessage("Message is required")
    .isLength({ max: 500 })
    .withMessage("Message cannot exceed 500 characters"),
  body("category")
    .optional()
    .isIn(["general", "design", "performance", "features", "bugs"])
    .withMessage("Invalid category"),
  body("name")
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage("Name cannot exceed 50 characters"),
  body("platform")
    .optional()
    .isIn(["ios", "android", "web", ""])
    .withMessage("Invalid platform"),
];

router.use(protect);

router.post("/", feedbackRules, validate, submitFeedback);
router.get("/public", getPublicFeedback);      
router.get("/mine", getMyFeedback);             
router.delete("/mine", deleteMyFeedback);      
router.get("/", restrictTo("admin"), getAllFeedback);
router.delete("/:id", restrictTo("admin"), deleteFeedback); 

module.exports = router;