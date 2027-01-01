const mongoose = require("mongoose");

const materialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, trim: true },
    unit: { type: String, enum: ["piece", "sq ft", "litre"] },
    stockQty: { type: Number, default: 0, min: 0 },
    // select: false keeps these out of queries unless you ask for them
    costPrice: { type: Number, min: 0, select: false },
    supplierName: { type: String, trim: true, select: false },
    supplierPhone: { type: String, trim: true, select: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Material", materialSchema);