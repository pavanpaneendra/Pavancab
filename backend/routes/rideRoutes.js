const express = require("express");
const router = express.Router();
const {
  estimateFare,
  requestRide,
  acceptRide,
  updateRideStatus,
  addTrackingPoint,
  getRide,
  getMyRides,
  getAvailableRequests,
} = require("../controllers/rideController");
const { protect } = require("../middleware/auth");
const { restrictTo } = require("../middleware/role");

router.post("/estimate", protect, estimateFare);
router.post("/", protect, restrictTo("user"), requestRide);
router.get("/history", protect, getMyRides);
router.get("/requests", protect, restrictTo("driver"), getAvailableRequests);
router.get("/:id", protect, getRide);
router.patch("/:id/accept", protect, restrictTo("driver"), acceptRide);
router.patch("/:id/status", protect, updateRideStatus);
router.post("/:id/tracking", protect, restrictTo("driver"), addTrackingPoint);

module.exports = router;
