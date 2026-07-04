const crypto = require("crypto");
const Payment = require("../models/Payment");
const Ride = require("../models/Ride");

// @desc Process payment for a completed ride (mock gateway)
const processPayment = async (req, res) => {
  try {
    const { rideId, method } = req.body;
    const ride = await Ride.findById(rideId);
    if (!ride) return res.status(404).json({ message: "Ride not found" });
    if (ride.status !== "completed")
      return res.status(400).json({ message: "Ride must be completed before payment" });

    const existing = await Payment.findOne({ ride: rideId });
    if (existing && existing.status === "success") {
      return res.status(409).json({ message: "This ride has already been paid for" });
    }

    const receiptId = `UCAB-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const payment = await Payment.create({
      ride: rideId,
      user: req.user._id,
      amount: ride.finalFare || ride.estimatedFare,
      method: method || "card",
      status: "success",
      receiptId,
      paidAt: new Date(),
    });

    res.status(201).json(payment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get receipt / payment for a specific ride
const getPaymentByRide = async (req, res) => {
  try {
    const payment = await Payment.findOne({ ride: req.params.rideId }).populate({
      path: "ride",
      populate: [{ path: "driver", select: "name vehicle" }],
    });
    if (!payment) return res.status(404).json({ message: "No payment found for this ride" });
    res.json(payment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get all payments for the logged-in user
const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ user: req.user._id })
      .populate("ride")
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { processPayment, getPaymentByRide, getMyPayments };
