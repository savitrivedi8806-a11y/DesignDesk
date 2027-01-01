require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Project = require("../models/Project");
const Handover = require("../models/Handover");

const seedHandovers = async () => {
  try {
    await connectDB();

    const project = await Project.findOne({ title: "Modular Kitchen" });
    if (!project) {
      throw new Error("Project not found. Run projectSeeder.js first.");
    }

    if (await Handover.exists({ projectId: project._id })) {
      console.log("Skipped (handover already exists for this project)");
      return;
    }

    await Handover.create({
      projectId: project._id,
      checklist: [
        { item: "Cabinets fitted" },
        { item: "Sink and fittings tested" },
        { item: "Site cleaned" },
        { item: "Keys handed over" },
      ],
      handoverDate: new Date("2027-03-12"),
    });
    console.log("Created handover");
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedHandovers();