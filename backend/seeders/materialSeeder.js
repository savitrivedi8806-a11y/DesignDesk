require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Material = require("../models/Material");

const materials = [
  {
    name: "Plywood 18mm",
    category: "Wood",
    unit: "sq ft",
    stockQty: 500,
    costPrice: 95,
    supplierName: "Sample Wood Supplier",
    supplierPhone: "9000000004",
  },
  {
    name: "Interior Paint",
    category: "Paint",
    unit: "litre",
    stockQty: 80,
    costPrice: 320,
    supplierName: "Sample Paint Supplier",
    supplierPhone: "9000000005",
  },
  {
    name: "Cabinet Handle",
    category: "Hardware",
    unit: "piece",
    stockQty: 150,
    costPrice: 60,
    supplierName: "Sample Hardware Supplier",
    supplierPhone: "9000000006",
  },
];

const seedMaterials = async () => {
  try {
    await connectDB();

    for (const material of materials) {
      if (await Material.exists({ name: material.name })) {
        console.log(`Skipped (already exists): ${material.name}`);
        continue;
      }
      await Material.create(material);
      console.log(`Created: ${material.name}`);
    }
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedMaterials();