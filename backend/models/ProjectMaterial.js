const mongoose = require("mongoose");

const projectMaterialSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    materialId: { type: mongoose.Schema.Types.ObjectId, ref: "Material", required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

// A material can be added to a project only once
projectMaterialSchema.index({ projectId: 1, materialId: 1 }, { unique: true });

module.exports = mongoose.model("ProjectMaterial", projectMaterialSchema);