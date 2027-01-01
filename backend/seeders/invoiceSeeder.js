require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Project = require("../models/Project");
const Invoice = require("../models/Invoice");

const seedInvoices = async () => {
  try {
    await connectDB();

    const project = await Project.findOne({ title: "Modular Kitchen" });
    if (!project) {
      throw new Error("Project not found. Run projectSeeder.js first.");
    }

    if (await Invoice.exists({ invoiceNo: "INV-0001" })) {
      console.log("Skipped (INV-0001 already exists)");
      return;
    }

    const invoice = await Invoice.create({
      invoiceNo: "INV-0001",
      projectId: project._id,
      amount: 177000,
      dueDate: new Date("2027-02-10"),
      payments: [{ amount: 50000, date: new Date("2027-01-11"), method: "UPI" }],
    });
    console.log(`Created: ${invoice.invoiceNo} (${invoice.status})`);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedInvoices();