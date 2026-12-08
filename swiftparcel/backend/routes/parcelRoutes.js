const express = require("express");
const router = express.Router();
const { Parcel } = require("../models/Parcel.js");
const { Hub } = require("../models/Hub.js");
const authGuard = require("../middleware/authGuard.js");
const authorize = require("../middleware/authorize.js");
const validateParcel = require("../middleware/validateParcel.js");

router.post(
  "/",
  authGuard,
  validateParcel,
  async (req, res) => {
    try {
      const { originHubId, destinationCity, weightKg, serviceType } = req.body;

      // Check hub exists
      const hub = await Hub.findById(originHubId);
      if (!hub) {
        return res.status(400).json({
          success: false,
          message: "Origin hub not found",
        });
      }

      // Check hub is operational
      if (!hub.isOperational) {
        return res.status(400).json({
          success: false,
          message: "Origin hub is not operational",
        });
      }

      // Calculate charge on server
      const baseCharge = 50 + 20 * weightKg;
      let charge;
      if (serviceType === "express") {
        charge = Math.round(baseCharge * 1.5);
      } else {
        charge = Math.round(baseCharge);
      }

      // Generate trackingId
      const timestamp = Date.now();
      const randomDigits = Math.floor(1000 + Math.random() * 9000);
      const trackingId = `SP${timestamp}${randomDigits}`;

      // Create parcel
      const parcel = new Parcel({
        trackingId,
        customerId: req.user.id,
        originHubId,
        destinationCity,
        weightKg,
        serviceType,
        charge,
        status: "booked",
      });

      const savedParcel = await parcel.save();

      // Emit event
      const parcelEvents = require("../events/parcelEvents.js");
      parcelEvents.emit("parcel-booked", {
        trackingId: savedParcel.trackingId,
        destinationCity: savedParcel.destinationCity,
        customerEmail: req.user.email,
      });

      res.status(201).json({
        success: true,
        data: savedParcel,
        message: "Parcel booked successfully",
      });
    } catch (error) {
      next(error);
    }
  }
);

router.get("/my", authGuard, async (req, res) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate("originHubId", "name city");
    res.json({
      success: true,
      data: parcels,
    });
  } catch (error) {
    next(error);
  }
});

router.patch(
  "/:id/cancel",
  authGuard,
  async (req, res, next) => {
    try {
      const parcel = await Parcel.findById(req.params.id);
      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: "Parcel not found",
        });
      }

      // Only owner can cancel
      if (parcel.customerId.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: "Not authorized to cancel this parcel",
        });
      }

      // Only booked status can be cancelled
      if (parcel.status !== "booked") {
        return res.status(400).json({
          success: false,
          message: "Only parcels with status 'booked' can be cancelled",
        });
      }

      parcel.status = "cancelled";
      await parcel.save();

      res.json({
        success: true,
        data: parcel,
        message: "Parcel cancelled successfully",
      });
    } catch (error) {
      next(error);
    }
  }
);

router.patch(
  "/:id/status",
  authGuard,
  authorize("agent"),
  async (req, res, next) => {
    try {
      const { status } = req.body;
      const FLOW = ["booked", "in-transit", "out-for-delivery", "delivered"];

      const currentIndex = FLOW.indexOf(parcel.status);
      const targetIndex = FLOW.indexOf(status);

      if (currentIndex === -1 || targetIndex === -1) {
        return res.status(400).json({
          success: false,
          message: "Invalid status transition",
        });
      }

      // Accept only next immediate status
      if (targetIndex !== currentIndex + 1) {
        return res.status(400).json({
          success: false,
          message: "Only next immediate status is allowed",
        });
      }

      const parcel = await Parcel.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true }
      );

      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: "Parcel not found",
        });
      }

      res.json({
        success: true,
        data: parcel,
        message: "Parcel status updated",
      });
    } catch (error) {
      next(error);
    }
  }
);

// Unknown route handler for /api/v1/parcels
router.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

module.exports = router;