const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (!destinationCity || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: "destinationCity is required",
    });
  }

  if (typeof weightKg !== "number" || weightKg <= 0) {
    return res.status(400).json({
      success: false,
      message: "weightKg must be a positive number",
    });
  }

  if (!serviceType || !["standard", "express"].includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: "serviceType must be 'standard' or 'express'",
    });
  }

  next();
};

module.exports = validateParcel;