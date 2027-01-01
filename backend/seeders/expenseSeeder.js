require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Project = require("../models/Project");
const Expense = require("../models/Expense");

const expenses = [
  { title: "Plywood purchase", category: "material", amount: 11400, date: new Date("2027-01-12") },
  { title: "Carpenter wages", category: "labour", amount: 8000, date: new Date("2027-01-15") },
  { title: "Material delivery", category: "transport", amount: 1500, date: new Date("2027-01-12") },
];

const seedExpenses = async () => {
  try {
    await connectDB();

    const project = await Project.findOne({ title: "Modular Kitchen" });
    if (!project) {
      throw new Error("Project not found. Run projectSeeder.js first.");
    }

    for (const expense of expenses) {
      if (await Expense.exists({ projectId: project._id, title: expense.title })) {
        console.log(`Skipped (already exists): ${expense.title}`);
        continue;
      }
      await Expense.create({ ...expense, projectId: project._id });
      console.log(`Created: ${expense.title}`);
    }
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedExpenses();