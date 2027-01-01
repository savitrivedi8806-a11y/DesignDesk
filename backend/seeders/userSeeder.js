require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

const users = [
  {
    name: "Admin",
    email: "admin@designdesk.com",
    password: "Admin@123",
    phone: "9000000001",
    address: "Office",
    role: "admin",
  },
  {
    name: "Test Customer",
    email: "customer@designdesk.com",
    password: "Customer@123",
    phone: "9000000002",
    address: "Sample address",
    role: "customer",
  },
];

const seedUsers = async () => {
  try {
    await connectDB();

    for (const user of users) {
      const exists = await User.findOne({ email: user.email });
      if (exists) {
        console.log(`Skipped (already exists): ${user.email}`);
        continue;
      }
      await User.create(user); // runs the password hashing
      console.log(`Created: ${user.email}`);
    }
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedUsers();
