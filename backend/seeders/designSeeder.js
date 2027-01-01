require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Project = require("../models/Project");
const Design = require("../models/Design");

const designs = [
  {
    title: "Kitchen Layout",
    type: "layout",
    fileUrl: "https://example.com/files/kitchen-layout.pdf",
    status: "in review",
  },
  {
    title: "Kitchen 3D View",
    type: "3d",
    fileUrl: "https://example.com/files/kitchen-3d.jpg",
    status: "draft",
  },
];

const seedDesigns = async () => {
  try {
    await connectDB();

    const project = await Project.findOne({ title: "Modular Kitchen" });
    if (!project) {
      throw new Error("Project not found. Run projectSeeder.js first.");
    }

    for (const design of designs) {
      if (await Design.exists({ projectId: project._id, title: design.title })) {
        console.log(`Skipped (already exists): ${design.title}`);
        continue;
      }
      await Design.create({ ...design, projectId: project._id });
      console.log(`Created: ${design.title}`);
    }
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDesigns();