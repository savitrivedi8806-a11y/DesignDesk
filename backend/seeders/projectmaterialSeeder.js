require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Project = require("../models/Project");
const Material = require("../models/Material");
const ProjectMaterial = require("../models/ProjectMaterial");

const assignments = [
  { materialName: "Plywood 18mm", quantity: 120 },
  { materialName: "Interior Paint", quantity: 10 },
  { materialName: "Cabinet Handle", quantity: 16 },
];

const seedProjectMaterials = async () => {
  try {
    await connectDB();

    const project = await Project.findOne({ title: "Modular Kitchen" });
    if (!project) {
      throw new Error("Project not found. Run projectSeeder.js first.");
    }

    for (const { materialName, quantity } of assignments) {
      const material = await Material.findOne({ name: materialName });
      if (!material) {
        throw new Error(`${materialName} not found. Run materialSeeder.js first.`);
      }

      const filter = { projectId: project._id, materialId: material._id };
      if (await ProjectMaterial.exists(filter)) {
        console.log(`Skipped (already assigned): ${materialName}`);
        continue;
      }
      await ProjectMaterial.create({ ...filter, quantity });
      console.log(`Assigned: ${materialName} x ${quantity}`);
    }
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedProjectMaterials();