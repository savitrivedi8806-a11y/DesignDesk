const mongoose = require("mongoose");

const enquirySchema = new mongoose.Schema(
  {
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    meetingDate: { type: Date },
    meetingNotes: { type: String, select: false }, // admin only
    requirements: { type: String, trim: true }, // customer can view
    budget: { type: Number, min: 0 },
    status: { type: String, enum: ["new", "converted", "closed"], default: "new" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Enquiry", enquirySchema);