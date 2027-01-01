require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const Enquiry = require("../models/Enquiry");

const enquiries = [
  {
    meetingDate: new Date("2027-01-05"),
    meetingNotes: "Customer prefers a modern style. Visit the site next.",
    requirements: "Interior design for a 2BHK flat",
    budget: 800000,
    status: "new",
  },
  {
    meetingDate: new Date("2026-12-20"),
    meetingNotes: "Agreed to go ahead with the project.",
    requirements: "Modular kitchen with storage",
    budget: 250000,
    status: "converted",
  },
];

const seedEnquiries = async () => {
  try {
    await connectDB();

    const customer = await User.findOne({ email: "customer@designdesk.com" });
    if (!customer) {
      throw new Error("Test customer not found. Run userSeeder.js first.");
    }

    for (const enquiry of enquiries) {
      const filter = { customerId: customer._id, requirements: enquiry.requirements };
      if (await Enquiry.exists(filter)) {
        console.log(`Skipped (already exists): ${enquiry.requirements}`);
        continue;
      }
      await Enquiry.create({ ...enquiry, customerId: customer._id });
      console.log(`Created: ${enquiry.requirements}`);
    }
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedEnquiries();