const mongoose = require("mongoose");

const designSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    title: { type: String, trim: true },
    type: { type: String, enum: ["layout", "3d"] },
    fileUrl: { type: String, trim: true }, // link to uploaded file
    status: {
      type: String,
      enum: ["draft", "in review", "approved", "changes requested"],
      default: "draft",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Design", designSchema);