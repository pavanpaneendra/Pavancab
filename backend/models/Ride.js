const mongoose = require("mongoose");

const rideSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    driver: { type: mongoose.Schema.Types.ObjectId, ref: "Driver", default: null },
    pickup: {
      address: { type: String, required: true },
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    dropoff: {
      address: { type: String, required: true },
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    cabCategory: { type: String, enum: ["mini", "sedan", "suv", "premium"], default: "mini" },
    distanceKm: { type: Number, required: true },
    estimatedFare: { type: Number, required: true },
    finalFare: { type: Number },
    status: {
      type: String,
      enum: ["requested", "accepted", "arriving", "in_progress", "completed", "cancelled"],
      default: "requested",
    },
    otp: { type: String },
    requestedAt: { type: Date, default: Date.now },
    acceptedAt: Date,
    startedAt: Date,
    completedAt: Date,
    cancelledBy: { type: String, enum: ["user", "driver", null], default: null },
    trackingPoints: [
      {
        lat: Number,
        lng: Number,
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Ride", rideSchema);
