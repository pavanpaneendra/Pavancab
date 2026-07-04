const express = require("express");
const router = express.Router();
const {
  processPayment,
  getPaymentByRide,
  getMyPayments,
} = require("../controllers/paymentController");
const { protect } = require("../middleware/auth");
const { restrictTo } = require("../middleware/role");

router.post("/", protect, restrictTo("user"), processPayment);
router.get("/history", protect, restrictTo("user"), getMyPayments);
router.get("/ride/:rideId", protect, getPaymentByRide);

module.exports = router;
