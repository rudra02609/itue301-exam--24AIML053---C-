const express = require("express");
const mongoose = require("mongoose");
const requestLogger = require("./middleware/requestLogger");
const authGuard = require("./middleware/authGuard");
const authorize = require("./middleware/authorize");
const validateParcel = require("./middleware/validateParcel");
const errorHandler = require("./middleware/errorHandler");

const { connectDB } = require("./config/db");
const Customer = require("./models/Customer");
const Hub = require("./models/Hub");
const Parcel = require("./models/Parcel");
const authRoutes = require("./routes/authRoutes");
const hubRoutes = require("./routes/hubRoutes");
const parcelRoutes = require("./routes/parcelRoutes");

const app = express();

app.use(express.json());

// Middleware
app.use(requestLogger);

// Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/hubs", hubRoutes);
app.use("/api/v1/parcels", parcelRoutes);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Global error handler (registered last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  connectDB();
});