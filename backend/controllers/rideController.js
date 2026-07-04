const Ride = require("../models/Ride");
const Driver = require("../models/Driver");

const FARE_BASE = { mini: 40, sedan: 60, suv: 90, premium: 130 };
const FARE_PER_KM = { mini: 12, sedan: 16, suv: 22, premium: 32 };

const toRad = (v) => (v * Math.PI) / 180;
const haversine = (lat1, lng1, lat2, lng2) => {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// @desc Estimate fare for a trip before booking
const estimateFare = async (req, res) => {
  try {
    const { pickup, dropoff, cabCategory } = req.body;
    const distanceKm = Number(
      haversine(pickup.lat, pickup.lng, dropoff.lat, dropoff.lng).toFixed(2)
    );
    const category = cabCategory || "mini";
    const fare = Math.round(FARE_BASE[category] + distanceKm * FARE_PER_KM[category]);
    res.json({ distanceKm, estimatedFare: fare, category });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Book / request a ride
const requestRide = async (req, res) => {
  try {
    const { pickup, dropoff, cabCategory } = req.body;
    const distanceKm = Number(
      haversine(pickup.lat, pickup.lng, dropoff.lat, dropoff.lng).toFixed(2)
    );
    const category = cabCategory || "mini";
    const estimatedFare = Math.round(FARE_BASE[category] + distanceKm * FARE_PER_KM[category]);
    const otp = String(Math.floor(1000 + Math.random() * 9000));

    const ride = await Ride.create({
      user: req.user._id,
      pickup,
      dropoff,
      cabCategory: category,
      distanceKm,
      estimatedFare,
      otp,
      status: "requested",
    });

    res.status(201).json(ride);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Driver accepts a ride
const acceptRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ message: "Ride not found" });
    if (ride.status !== "requested")
      return res.status(400).json({ message: "Ride is no longer available" });

    ride.driver = req.driver._id;
    ride.status = "accepted";
    ride.acceptedAt = new Date();
    await ride.save();
    await Driver.findByIdAndUpdate(req.driver._id, { isAvailable: false });

    res.json(ride);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Update ride status (arriving / in_progress / completed / cancelled)
const updateRideStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ message: "Ride not found" });

    ride.status = status;
    if (status === "in_progress") ride.startedAt = new Date();
    if (status === "completed") {
      ride.completedAt = new Date();
      ride.finalFare = ride.estimatedFare;
      await Driver.findByIdAndUpdate(ride.driver, {
        isAvailable: true,
        $inc: { totalRides: 1 },
      });
    }
    if (status === "cancelled") {
      ride.cancelledBy = req.role;
      if (ride.driver) await Driver.findByIdAndUpdate(ride.driver, { isAvailable: true });
    }

    await ride.save();
    res.json(ride);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Push a live tracking point (driver's current position during ride)
const addTrackingPoint = async (req, res) => {
  try {
    const { lat, lng } = req.body;
    const ride = await Ride.findByIdAndUpdate(
      req.params.id,
      { $push: { trackingPoints: { lat, lng } } },
      { new: true }
    );
    res.json(ride);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get a single ride (for live tracking screen)
const getRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id)
      .populate("driver", "-password")
      .populate("user", "-password");
    if (!ride) return res.status(404).json({ message: "Ride not found" });
    res.json(ride);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Ride history for the logged in user or driver
const getMyRides = async (req, res) => {
  try {
    const filter = req.role === "driver" ? { driver: req.driver._id } : { user: req.user._id };
    const rides = await Ride.find(filter)
      .populate("driver", "name vehicle rating")
      .populate("user", "name phone")
      .sort({ createdAt: -1 });
    res.json(rides);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Requested rides queue for drivers
const getAvailableRequests = async (req, res) => {
  try {
    const rides = await Ride.find({ status: "requested" })
      .populate("user", "name phone")
      .sort({ createdAt: -1 });
    res.json(rides);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  estimateFare,
  requestRide,
  acceptRide,
  updateRideStatus,
  addTrackingPoint,
  getRide,
  getMyRides,
  getAvailableRequests,
};
