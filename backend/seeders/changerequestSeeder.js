require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Project = require("../models/Project");
const Design = require("../models/Design");
const ChangeRequest = require("../models/ChangeRequest");

const seedChangeRequests = async () => {
  try {
    await connectDB();

    const project = await Project.findOne({ title: "Modular Kitchen" });
    if (!project) {
      throw new Error("Project not found. Run projectSeeder.js first.");
    }

    const design = await Design.findOne({ projectId: project._id, title: "Kitchen Layout" });
    if (!design) {
      throw new Error("Design not found. Run designSeeder.js first.");
    }

    const requests = [
      {
        designId: design._id,
        description: "Please move the sink closer to the window.",
        status: "pending",
      },
      {
        // no designId: a general request about the project
        description: "Add one more storage cabinet.",
        adminReply: "Accepted. We will include it in the next design.",
        status: "accepted",
      },
    ];

    for (const request of requests) {
      const filter = { projectId: project._id, description: request.description };
      if (await ChangeRequest.exists(filter)) {
        console.log(`Skipped (already exists): ${request.description}`);
        continue;
      }
      await ChangeRequest.create({
        ...request,
        projectId: project._id,
        customerId: project.customerId,
      });
      console.log(`Created: ${request.description}`);
    }
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedChangeRequests();