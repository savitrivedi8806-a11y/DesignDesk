const mongoose = require("mongoose");

const changeRequestSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    designId: { type: mongoose.Schema.Types.ObjectId, ref: "Design" }, // optional
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    description: { type: String, required: true, trim: true },
    adminReply: { type: String, trim: true },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "done", "cancelled"],
      default: "pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ChangeRequest", changeRequestSchema);