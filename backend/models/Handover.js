const mongoose = require("mongoose");

const checklistSchema = new mongoose.Schema({
  item: { type: String, required: true, trim: true },
  isDone: { type: Boolean, default: false },
});

const handoverSchema = new mongoose.Schema(
  {
    // one handover per project
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, unique: true },
    checklist: [checklistSchema],
    handoverDate: { type: Date },
    customerConfirmed: { type: Boolean, default: false },
    rating: { type: Number, min: 1, max: 5 },
    feedback: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Handover", handoverSchema);