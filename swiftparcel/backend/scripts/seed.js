const mongoose = require("mongoose");
const Hub = require("../models/Hub.js");
const Customer = require("../models/Customer.js");

mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/swiftparcel")
  .then(async () => {
    // Clear existing data
    await Hub.deleteMany({});
    await Customer.deleteMany({});
    await Parcel.deleteMany({});

    // Seed hubs
    const hubs = [
      {
        name: "Ahmedabad Hub",
        city: "Ahmedabad",
        pincode: "380001",
        isOperational: true,
      },
      {
        name: "Vadodara Hub",
        city: "Vadodara",
        pincode: "390001",
        isOperational: true,
      },
      {
        name: "Surat Hub",
        city: "Surat",
        pincode: "395001",
        isOperational: false,
      },
    ];

    const createdHubs = await Hub.insertMany(hubs);
    console.log("Hubs seeded:", createdHubs.length);

    // Seed agent customer directly
    const bcrypt = require("bcrypt");
    const agentPasswordHashed = await new Promise((resolve, reject) => {
      bcrypt.hash("agent123", 10, (err, hash) => {
        if (err) reject(err);
        else resolve(hash);
      });
    });

    const agentCustomer = new Customer({
      name: "Agent User",
      email: "agent@swiftparcel.com",
      password: agentPasswordHashed,
      phone: "9876543210",
      role: "agent",
    });

    await agentCustomer.save();
    console.log("Agent customer seeded");

    mongoose.disconnect();
    console.log("Seed complete");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  });