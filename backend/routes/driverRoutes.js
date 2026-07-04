const express = require("express");
const router = express.Router();
const {
  getNearbyDrivers,
  updateAvailability,
  updateLocation,
  verifyDriver,
} = require("../controllers/driverController");
const { protect } = require("../middleware/auth");
const { restrictTo } = require("../middleware/role");

router.get("/nearby", protect, getNearbyDrivers);
router.patch("/availability", protect, restrictTo("driver"), updateAvailability);
router.patch("/location", protect, restrictTo("driver"), updateLocation);
router.patch("/:id/verify", protect, restrictTo("admin"), verifyDriver);

module.exports = router;
