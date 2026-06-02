const express = require("express");
const router = express.Router();

const {
  register,
  login,
  logout,
  getMe,
} = require("../controllers/authController");
const { changePassword } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const {
  registerRules,
  loginRules,
  changePasswordRules,
  validate,
} = require("../middleware/validationMiddleware");

// Public
router.post("/register", registerRules, validate, register);
router.post("/login",    loginRules,    validate, login);

// Private
router.put("/change-password", protect, changePasswordRules, validate, changePassword);
router.post("/logout", protect, logout);
router.get("/me",      protect, getMe);

module.exports = router;