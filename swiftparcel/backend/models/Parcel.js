const mongoose = require("mongoose");

const parcelSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: true,
      unique: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    originHubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hub",
      required: true,
    },
    destinationCity: {
      type: String,
      required: true,
    },
    weightKg: {
      type: Number,
      required: true,
      min: [0.1, "Weight must be at least 0.1 kg"],
      max: [30, "Weight must not exceed 30 kg"],
    },
    serviceType: {
      type: String,
      enum: ["standard", "express"],
      default: "standard",
    },
    charge: {
      type: Number,
      min: [0, "Charge must be at least 0"],
    },
    status: {
      type: String,
      enum: ["booked", "in-transit", "out-for-delivery", "delivered", "cancelled"],
      default: "booked",
    },
  },
  { timestamps: true }
);

// Compound index: customerId ascending, createdAt descending
parcelSchema.index({ customerId: 1, createdAt: -1 });

module.exports = mongoose.model("Parcel", parcelSchema);