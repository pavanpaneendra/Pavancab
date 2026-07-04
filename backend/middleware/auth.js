const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Driver = require("../models/Driver");

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      if (decoded.role === "driver") {
        req.driver = await Driver.findById(decoded.id).select("-password");
        if (!req.driver) return res.status(401).json({ message: "Driver not found" });
      } else {
        req.user = await User.findById(decoded.id).select("-password");
        if (!req.user) return res.status(401).json({ message: "User not found" });
      }
      req.role = decoded.role;
      next();
    } catch (error) {
      return res.status(401).json({ message: "Not authorized, token invalid" });
    }
  } else {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }
};

module.exports = { protect };
