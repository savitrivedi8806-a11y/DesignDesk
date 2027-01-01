require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Project = require("../models/Project");
const Quotation = require("../models/Quotation");

const seedQuotations = async () => {
  try {
    await connectDB();

    const project = await Project.findOne({ title: "Modular Kitchen" });
    if (!project) {
      throw new Error("Project not found. Run projectSeeder.js first.");
    }

    if (await Quotation.exists({ projectId: project._id })) {
      console.log("Skipped (quotation already exists for this project)");
      return;
    }

    const quotation = await Quotation.create({
      projectId: project._id,
      items: [
        { description: "Kitchen cabinets", quantity: 8, price: 15000 },
        { description: "Granite countertop", quantity: 1, price: 45000 },
        { description: "Sink and fittings", quantity: 1, price: 12000 },
      ],
      status: "sent",
    });
    console.log(`Created quotation, total: ${quotation.totalAmount}`);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedQuotations();