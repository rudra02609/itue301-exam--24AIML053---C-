const express = require("express");
const router = express.Router();
const { Hub } = require("../models/Hub.js");
const authGuard = require("../middleware/authGuard.js");
const authorize = require("../middleware/authorize.js");
const nodeCache = require("node-cache");

const cache = new nodeCache({ ttl: 60, checkperiod: 120 });

router.get("/", async (req, res) => {
  const cachedData = cache.get("hubs:all");
  if (cachedData) {
    console.log("Cache HIT for hubs");
    return res.json({
      success: true,
      data: cachedData,
      headers: { "X-Cache": "HIT" },
    });
  }

  const hubs = await Hub.find({});
  console.log("Cache MISS for hubs");
  cache.set("hubs:all", hubs);
  res.set("X-Cache", "MISS");
  res.json({
    success: true,
    data: hubs,
  });
});

router.patch("/:id", authGuard, authorize("agent"), async (req, res) => {
  try {
    const hub = await Hub.findByIdAndUpdate(req.params.id, {
      isOperational: !req.body.isOperational,
    }, { new: true });

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: "Hub not found",
      });
    }

    // Invalidate cache
    cache.del("hubs:all");

    res.json({
      success: true,
      data: hub,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;