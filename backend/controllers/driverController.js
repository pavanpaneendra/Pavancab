const Driver = require("../models/Driver");

// @desc Get nearby available drivers (haversine distance)
const getNearbyDrivers = async (req, res) => {
  try {
    const { lat, lng, category } = req.query;
    if (!lat || !lng) return res.status(400).json({ message: "lat and lng are required" });

    const query = { isAvailable: true, verificationStatus: "verified" };
    if (category) query["vehicle.category"] = category;

    const drivers = await Driver.find(query).select("-password");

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

    const withDistance = drivers
      .map((d) => ({
        ...d.toObject(),
        distanceKm: Number(
          haversine(Number(lat), Number(lng), d.currentLocation.lat, d.currentLocation.lng).toFixed(2)
        ),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 10);

    res.json(withDistance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Update driver availability
const updateAvailability = async (req, res) => {
  try {
    const { isAvailable } = req.body;
    const driver = await Driver.findByIdAndUpdate(
      req.driver._id,
      { isAvailable },
      { new: true }
    ).select("-password");
    res.json(driver);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Update driver current location
const updateLocation = async (req, res) => {
  try {
    const { lat, lng } = req.body;
    const driver = await Driver.findByIdAndUpdate(
      req.driver._id,
      { currentLocation: { lat, lng } },
      { new: true }
    ).select("-password");
    res.json(driver);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Admin: verify a driver
const verifyDriver = async (req, res) => {
  try {
    const { status } = req.body;
    const driver = await Driver.findByIdAndUpdate(
      req.params.id,
      { verificationStatus: status },
      { new: true }
    ).select("-password");
    res.json(driver);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getNearbyDrivers, updateAvailability, updateLocation, verifyDriver };
