const User = require("../models/User");
const Driver = require("../models/Driver");
const generateToken = require("../utils/generateToken");

// @desc Register a new user (rider)
const registerUser = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: "Email already registered" });

    const user = await User.create({ name, email, phone, password });
    const token = generateToken(user._id, "user");
    res.status(201).json({ token, user: user.toSafeObject(), role: "user" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Login user
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const token = generateToken(user._id, "user");
    res.json({ token, user: user.toSafeObject(), role: "user" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Register a new driver
const registerDriver = async (req, res) => {
  try {
    const { name, email, phone, password, licenseNumber, vehicle } = req.body;
    if (!name || !email || !phone || !password || !licenseNumber) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const existing = await Driver.findOne({ $or: [{ email }, { licenseNumber }] });
    if (existing) return res.status(409).json({ message: "Driver already registered" });

    const driver = await Driver.create({ name, email, phone, password, licenseNumber, vehicle });
    const token = generateToken(driver._id, "driver");
    res.status(201).json({ token, driver: driver.toSafeObject(), role: "driver" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Login driver
const loginDriver = async (req, res) => {
  try {
    const { email, password } = req.body;
    const driver = await Driver.findOne({ email });
    if (!driver || !(await driver.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    const token = generateToken(driver._id, "driver");
    res.json({ token, driver: driver.toSafeObject(), role: "driver" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get current logged in profile (user or driver)
const getMe = async (req, res) => {
  if (req.role === "driver") {
    return res.json({ role: "driver", profile: req.driver });
  }
  return res.json({ role: "user", profile: req.user });
};

module.exports = { registerUser, loginUser, registerDriver, loginDriver, getMe };
