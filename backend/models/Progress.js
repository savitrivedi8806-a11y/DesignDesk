const mongoose = require("mongoose");

const progressSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    stage: { type: String, required: true, trim: true }, // e.g. flooring, painting
    status: { type: String, enum: ["pending", "ongoing", "done"], default: "pending" },
    photos: [{ type: String, trim: true }], // photo links
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// The third argument stops Mongoose naming the collection "progresses"
module.exports = mongoose.model("Progress", progressSchema, "progress");