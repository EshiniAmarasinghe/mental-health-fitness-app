const { body, validationResult } = require("express-validator");
const AppError = require("../utils/AppError");

// Run after validation rules to check for errors.

exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors
      .array()
      .map((e) => e.msg)
      .join(". ");
    return next(new AppError(messages, 400));
  }
  next();
};

// Register rules
exports.registerRules = [
  body("firstName")
    .trim()
    .notEmpty()
    .withMessage("First name is required")
    .isLength({ min: 2, max: 30 })
    .withMessage("First name must be 2-30 characters")
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage("First name can only contain letters"),

  body("lastName")
    .trim()
    .notEmpty()
    .withMessage("Last name is required")
    .isLength({ min: 2, max: 30 })
    .withMessage("Last name must be 2-30 characters")
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage("Last name can only contain letters"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Enter a valid email address")
    .normalizeEmail(),

  body("countryCode")
    .trim()
    .notEmpty()
    .withMessage("Country code is required")
    .matches(/^[0-9]{1,3}$/)
    .withMessage("Country code must be 1-3 digits"),

  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Phone number is required")
    .isLength({ min: 7, max: 9 })
    .withMessage("Phone must be 7-9 digits")
    .matches(/^[0-9]+$/)
    .withMessage("Phone can only contain digits"),

  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),
];

// Login rules
exports.loginRules = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Enter a valid email address")
    .normalizeEmail(),

  body("password").notEmpty().withMessage("Password is required"),
];

// Update profile rules
exports.updateProfileRules = [
  body("firstName")
    .optional()
    .trim()
    .isLength({ min: 2, max: 30 })
    .withMessage("First name must be 2–30 characters")
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage("First name can only contain letters"),

  body("lastName")
    .optional()
    .trim()
    .isLength({ min: 2, max: 30 })
    .withMessage("Last name must be 2-30 characters")
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage("Last name can only contain letters"),

  body("email")
    .optional()
    .trim()
    .isEmail()
    .withMessage("Enter a valid email address")
    .normalizeEmail(),

  body("phone")
    .optional()
    .isLength({ min: 7, max: 10 })
    .withMessage("Phone must be 7-10 digits")
    .matches(/^[0-9]+$/)
    .withMessage("Phone can only contain digits"),

  body("bio")
    .optional()
    .isLength({ max: 150 })
    .withMessage("Bio cannot exceed 150 characters"),

  body("age")
    .optional()
    .isInt({ min: 5, max: 120 })
    .withMessage("Age must be between 5 and 120"),

  body("weight")
    .optional()
    .isFloat({ min: 20, max: 300 })
    .withMessage("Weight must be between 20 and 300 kg"),

  body("height")
    .optional()
    .isFloat({ min: 50, max: 250 })
    .withMessage("Height must be between 50 and 250 cm"),
];

exports.changePasswordRules = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required"),

  body("newPassword")
    .notEmpty()
    .withMessage("New password is required")
    .isLength({ min: 8 })
    .withMessage("New password must be at least 8 characters"),

  body("confirmPassword").custom((value, { req }) => {
    if (value !== req.body.newPassword) {
      throw new Error("Passwords do not match");
    }
    return true;
  }),
];

// Goals rules
exports.goalsRules = [
  body("fitnessGoals")
    .optional()
    .isArray()
    .withMessage("fitnessGoals must be an array"),

  body("activityLevel")
    .optional()
    .isIn(["sedentary", "light", "moderate", "active", "very_active", ""])
    .withMessage("Invalid activity level"),

  body("dietType")
    .optional()
    .isIn([
      "balanced",
      "vegetarian",
      "vegan",
      "keto",
      "paleo",
      "intermittent",
      "",
    ])
    .withMessage("Invalid diet type"),

  body("targetWeight")
    .optional({ nullable: true })
    .isFloat({ min: 20, max: 300 })
    .withMessage("Target weight must be 20-300 kg"),

  body("dailyCalories")
    .optional({ nullable: true })
    .isInt({ min: 500, max: 10000 })
    .withMessage("Daily calories must be 500-10000"),
];

// Sleep rules
exports.sleepRules = [
  body("bedMinute")
    .optional()
    .isInt({ min: 0, max: 59 })
    .withMessage("bedMinute must be 0-59"),

  body("wakeMinute")
    .optional()
    .isInt({ min: 0, max: 59 })
    .withMessage("wakeMinute must be 0-59"),

  body("activeDays")
    .optional()
    .isArray()
    .withMessage("activeDays must be an array"),

  body("sleepGoal")
    .optional()
    .isFloat({ min: 1, max: 12 })
    .withMessage("Sleep goal must be 1-12 hours"),

  body("windDown")
    .optional()
    .isInt({ min: 0, max: 120 })
    .withMessage("Wind down must be 0-120 minutes"),
];
