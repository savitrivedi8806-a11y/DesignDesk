require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Project = require("../models/Project");
const Progress = require("../models/Progress");

const stages = [
  {
    stage: "Demolition",
    status: "done",
    photos: ["https://example.com/photos/demolition.jpg"],
    date: new Date("2027-01-13"),
  },
  {
    stage: "Flooring",
    status: "ongoing",
    photos: ["https://example.com/photos/flooring.jpg"],
    date: new Date("2027-01-20"),
  },
  { stage: "Painting", status: "pending", photos: [], date: new Date("2027-02-15") },
];

const seedProgress = async () => {
  try {
    await connectDB();

    const project = await Project.findOne({ title: "Modular Kitchen" });
    if (!project) {
      throw new Error("Project not found. Run projectSeeder.js first.");
    }

    for (const item of stages) {
      if (await Progress.exists({ projectId: project._id, stage: item.stage })) {
        console.log(`Skipped (already exists): ${item.stage}`);
        continue;
      }
      await Progress.create({ ...item, projectId: project._id });
      console.log(`Created: ${item.stage} (${item.status})`);
    }
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedProgress();