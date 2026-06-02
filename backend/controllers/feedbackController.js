const Feedback = require("../models/Feedback");
const AppError = require("../utils/AppError");

exports.submitFeedback = async (req, res, next) => {
  try {
    const { rating, category, message, name, appVersion, platform } = req.body;

    const feedback = await Feedback.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          name: name ?? "",
          rating,
          category: category ?? "general",
          message,
          appVersion: appVersion ?? "",
          platform: platform ?? "",
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    res.status(200).json({ success: true, feedback });
  } catch (err) {
    next(err);
  }
};

exports.getPublicFeedback = async (req, res, next) => {
  try {
    const { category, sort = "-createdAt" } = req.query;

    const filter = {};
    if (category) filter.category = category;

    const feedback = await Feedback.find(filter)
      .populate("user", "firstName lastName")
      .sort(sort)
      .lean();

    const total = feedback.length;
    const avgRating = total
      ? +(feedback.reduce((sum, f) => sum + f.rating, 0) / total).toFixed(1)
      : 0;

    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    feedback.forEach((f) => {
      distribution[f.rating] = (distribution[f.rating] || 0) + 1;
    });

    res
      .status(200)
      .json({ success: true, count: total, avgRating, distribution, feedback });
  } catch (err) {
    next(err);
  }
};

exports.getMyFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.findOne({ user: req.user._id }).lean();
    res.status(200).json({ success: true, feedback: feedback ?? null });
  } catch (err) {
    next(err);
  }
};

exports.deleteMyFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.findOneAndDelete({ user: req.user._id });
    if (!feedback)
      return next(new AppError("No feedback found to delete.", 404));
    res
      .status(200)
      .json({ success: true, message: "Your review has been deleted." });
  } catch (err) {
    next(err);
  }
};

// GET —admin only
exports.getAllFeedback = async (req, res, next) => {
  try {
    const { category, rating, sort = "-createdAt" } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (rating) filter.rating = Number(rating);

    const feedback = await Feedback.find(filter)
      .populate("user", "firstName lastName email")
      .sort(sort)
      .lean();

    const total = feedback.length;
    const avgRating = total
      ? +(feedback.reduce((sum, f) => sum + f.rating, 0) / total).toFixed(2)
      : 0;

    res.status(200).json({ success: true, count: total, avgRating, feedback });
  } catch (err) {
    next(err);
  }
};

// DELETE -admin only
exports.deleteFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.findByIdAndDelete(req.params.id);
    if (!feedback) return next(new AppError("Feedback not found", 404));
    res.status(200).json({ success: true, message: "Feedback deleted" });
  } catch (err) {
    next(err);
  }
};
