require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Enquiry = require("../models/Enquiry");
const Project = require("../models/Project");

const seedProjects = async () => {
  try {
    await connectDB();

    const enquiry = await Enquiry.findOne({ status: "converted" });
    if (!enquiry) {
      throw new Error("No converted enquiry found. Run enquirySeeder.js first.");
    }

    if (await Project.exists({ enquiryId: enquiry._id })) {
      console.log("Skipped (project already exists for this enquiry)");
      return;
    }

    const project = await Project.create({
      title: "Modular Kitchen",
      customerId: enquiry.customerId,
      enquiryId: enquiry._id,
      designerName: "Sample Designer",
      designerPhone: "9000000003",
      siteAddress: "Sample address",
      startDate: new Date("2027-01-11"),
      endDate: new Date("2027-03-12"),
      status: "planning",
    });
    console.log(`Created: ${project.title}`);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedProjects();