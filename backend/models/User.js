const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "First name is required!"],
      trim: true,
      minlength: [2, "First name must be at least 2 characters"],
      maxlength: [30, "First name cannot exceed 30 characters"],
      match: [/^[a-zA-Z\s]+$/, "First name can only contain letters"],
    },

    lastName: {
      type: String,
      required: [true, "Last name is required!"],
      trim: true,
      minlength: [2, "Last name must be at least 2 characters"],
      maxlength: [30, "Last name cannot exceed 30 characters"],
      match: [/^[a-zA-Z\s]+$/, "Last name can only contain letters"],
    },

    email: {
      type: String,
      required: [true, "Email is required!"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address"],
    },

    countryCode: {
      type: String,
      required: [true, "Country code is required!"],
      trim: true,
      match: [/^[0-9]{1,3}$/, "Country code must be 1-3 digits"],
      default: "94",
    },

    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      minlength: [7, "Phone number must be at least 7 digits"],
      maxlength: [10, "Phone number cannot exceed 10 digits"],
      match: [/^[0-9]+$/, "Phone number can only contain digits"],
    },

    password: {
      type: String,
      required: [true, "Password is required!"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
    },

    // Edit Profile

    profilePhoto: {
      type: String,
      default: null,
    },

    bio: {
      type: String,
      maxlength: [150, "Bio cannot exceed 150 characters"],
      default: "",
    },

    age: {
      type: Number,
      min: [5, "Age must be at least 5"],
      max: [120, "Age cannot exceed 120"],
    },

    weight: {
      type: Number,
      min: [20, "Weight must be at least 20 kg"],
      max: [300, "Weight cannot exceed 300 kg"],
    },

    height: {
      type: Number,
      min: [50, "Height must be at least 50 cm"],
      max: [250, "Height cannot exceed 250 cm"],
    },

    // Role & status
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
  },
);

// Hash password
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Full name

userSchema.virtual("fullName").get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Full phone

userSchema.virtual("fullPhone").get(function () {
  return `+${this.countryCode}${this.phone}`;
});

module.exports = mongoose.model("User", userSchema);
