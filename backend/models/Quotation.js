const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 }, // price per unit
  },
  { _id: false }
);

const quotationSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    items: [itemSchema],
    totalAmount: { type: Number, default: 0 },
    status: { type: String, enum: ["draft", "sent", "approved", "rejected"], default: "draft" },
  },
  { timestamps: true }
);

// Calculate the total from the items before saving
quotationSchema.pre("validate", function () {
  this.totalAmount = this.items.reduce(
    (total, item) => total + (item.quantity || 0) * (item.price || 0),
    0
  );
});

module.exports = mongoose.model("Quotation", quotationSchema);