const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const driverSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, default: "driver" },
    licenseNumber: { type: String, required: true, unique: true },
    vehicle: {
      make: String,
      model: String,
      plateNumber: String,
      color: String,
      category: { type: String, enum: ["mini", "sedan", "suv", "premium"], default: "mini" },
    },
    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },
    isAvailable: { type: Boolean, default: false },
    currentLocation: {
      lat: { type: Number, default: 0 },
      lng: { type: Number, default: 0 },
    },
    rating: { type: Number, default: 5.0 },
    totalRides: { type: Number, default: 0 },
  },
  { timestamps: true }
);

driverSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

driverSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

driverSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model("Driver", driverSchema);
