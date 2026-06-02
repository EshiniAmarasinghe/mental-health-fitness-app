const User = require("../models/User");
const Goal = require("../models/Goal");
const SleepSchedule = require("../models/SleepSchedule");
const AppError = require("../utils/AppError");
const { uploadToCloudinary, deleteFromCloudinary } = require("../utils/cloudinary");

// PROFILE

// Get current user's profile

exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

// Update current user's profile
exports.updateProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      "firstName",
      "lastName",
      "email",
      "countryCode",
      "phone",
      "bio",
      "age",
      "weight",
      "height",
      "profilePhoto",
    ];

    // Build update object from only allowed fields
    const updateData = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    // If email is being changed, ensure it's not taken
    if (updateData.email && updateData.email !== req.user.email) {
      const exists = await User.findOne({ email: updateData.email });
      if (exists) {
        return next(new AppError("Email is already in use", 400));
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true, runValidators: true },
    );

    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

// PROFILE PHOTO

exports.uploadProfilePhoto = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new AppError("No image file provided", 400));
    }

    const user = await User.findById(req.user._id);

    // Delete old photo from Cloudinary if it exists
    if (user.profilePhoto) {
      await deleteFromCloudinary(user.profilePhoto).catch(() => {}); // non-fatal
    }

    const url = await uploadToCloudinary(req.file.buffer);

    user.profilePhoto = url;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({ success: true, profilePhoto: url, user });
  } catch (err) {
    next(err);
  }
};

exports.deleteProfilePhoto = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user.profilePhoto) {
      return next(new AppError("No profile photo to delete", 400));
    }

    await deleteFromCloudinary(user.profilePhoto).catch(() => {});

    user.profilePhoto = null;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({ success: true, message: "Profile photo removed", user });
  } catch (err) {
    next(err);
  }
};

// Delete

exports.deleteAccount = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { isActive: false });
    res.cookie("token", "none", {
      expires: new Date(Date.now() + 5000),
      httpOnly: true,
    });
    res.status(200).json({ success: true, message: "Account deactivated" });
  } catch (err) {
    next(err);
  }
};

// GOALS

// Get current user's goals
exports.getGoals = async (req, res, next) => {
  try {
    const goals = await Goal.findOne({ user: req.user._id });
    if (!goals) {
      return res
        .status(200)
        .json({ success: true, goals: null, message: "No goals set yet" });
    }
    res.status(200).json({ success: true, goals });
  } catch (err) {
    next(err);
  }
};

// Create or update current user's goals
exports.updateGoals = async (req, res, next) => {
  try {
    const {
      fitnessGoals,
      activityLevel,
      workoutFrequency,
      dietType,
      targetWeight,
      dailyCalories,
      dailyWater,
      sleepHours,
      moodCheckIn,
    } = req.body;

    const goals = await Goal.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          ...(fitnessGoals !== undefined && { fitnessGoals }),
          ...(activityLevel !== undefined && { activityLevel }),
          ...(workoutFrequency !== undefined && { workoutFrequency }),
          ...(dietType !== undefined && { dietType }),
          ...(targetWeight !== undefined && { targetWeight }),
          ...(dailyCalories !== undefined && { dailyCalories }),
          ...(dailyWater !== undefined && { dailyWater }),
          ...(sleepHours !== undefined && { sleepHours }),
          ...(moodCheckIn !== undefined && { moodCheckIn }),
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    res.status(200).json({ success: true, goals });
  } catch (err) {
    next(err);
  }
};

// SLEEP SCHEDULE

exports.getSleepSchedule = async (req, res, next) => {
  try {
    const schedules = await SleepSchedule.find({ user: req.user._id }).sort({
      createdAt: 1,
    });
    res.status(200).json({ success: true, sleepSchedules: schedules });
  } catch (err) {
    next(err);
  }
};

exports.updateSleepSchedule = async (req, res, next) => {
  try {
    const {
      _id,
      bedHour,
      wakeHour,
      activeDays,
      alarm,
      windDown,
      sleepGoal,
      reminders,
    } = req.body;

    let schedule;
    if (_id) {
      schedule = await SleepSchedule.findOneAndUpdate(
        { _id, user: req.user._id },
        {
          $set: {
            bedHour,
            wakeHour,
            activeDays,
            alarm,
            windDown,
            sleepGoal,
            reminders,
          },
        },
        { new: true, runValidators: true },
      );
      if (!schedule) return next(new AppError("Schedule not found", 404));
    } else {
      schedule = await SleepSchedule.create({
        user: req.user._id,
        bedHour,
        wakeHour,
        activeDays,
        alarm,
        windDown,
        sleepGoal,
        reminders,
      });
    }

    res.status(200).json({ success: true, sleepSchedule: schedule });
  } catch (err) {
    next(err);
  }
};

exports.deleteSleepSchedule = async (req, res, next) => {
  try {
    const schedule = await SleepSchedule.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!schedule) return next(new AppError("Schedule not found", 404));
    res.status(200).json({ success: true, message: "Schedule deleted" });
  } catch (err) {
    next(err);
  }
};

// ADMIN ONLY

// Get all users
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, users });
  } catch (err) {
    next(err);
  }
};

// Get user by ID
exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return next(new AppError("User not found", 404));
    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
};
