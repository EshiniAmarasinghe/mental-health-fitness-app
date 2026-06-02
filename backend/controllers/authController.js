const User = require("../models/User");
const AppError = require("../utils/AppError");
const { sendTokenResponse } = require("../utils/tokenUtils");

// Register user
exports.register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, countryCode, phone, password } =
      req.body;

    // Check if email already exists
    const existing = await User.findOne({ email });
    if (existing) {
      return next(
        new AppError("An account with that email already exists", 400),
      );
    }

    const user = await User.create({
      firstName,
      lastName,
      email,
      countryCode: countryCode || "94",
      phone,
      password,
    });

    sendTokenResponse(user, 201, res);
  } catch (err) {
    next(err);
  }
};

// Login user
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Fetch user WITH password (select:false on schema)
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return next(new AppError("Invalid email or password", 401));
    }

    if (!user.isActive) {
      return next(new AppError("Your account has been deactivated", 403));
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return next(new AppError("Invalid email or password", 401));
    }

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};

// Change password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select("+password");

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return next(new AppError("Current password is incorrect", 401));
    }

    user.password = newPassword;
    await user.save(); // triggers the bcrypt pre-save hook

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};

// Logout 
exports.logout = (req, res) => {
  res.cookie("token", "none", {
    expires: new Date(Date.now() + 5 * 1000), // expires in 5 s
    httpOnly: true,
  });
  res.status(200).json({ success: true, message: "Logged out successfully" });
};

// Get current logged-in user
exports.getMe = async (req, res, next) => {
  try {
    // req.user is set by the protect middleware
    const user = await User.findById(req.user._id);
    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
};
