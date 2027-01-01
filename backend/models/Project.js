const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    enquiryId: { type: mongoose.Schema.Types.ObjectId, ref: "Enquiry" },
    designerName: { type: String, trim: true }, // customer can view
    designerPhone: { type: String, trim: true }, // customer can view
    siteAddress: { type: String, trim: true },
    startDate: { type: Date },
    endDate: { type: Date },
    status: { type: String, enum: ["planning", "ongoing", "completed"], default: "planning" },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Project", projectSchema);