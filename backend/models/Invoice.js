const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
  amount: { type: Number, required: true, min: 1 },
  date: { type: Date, default: Date.now },
  method: { type: String, trim: true }, // e.g. cash, UPI, bank transfer
});

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNo: { type: String, required: true, unique: true, trim: true },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    amount: { type: Number, required: true, min: 0 },
    dueDate: { type: Date },
    payments: [paymentSchema],
    status: { type: String, enum: ["unpaid", "partial", "paid"], default: "unpaid" },
  },
  { timestamps: true }
);

// Set the status from the payments before saving
invoiceSchema.pre("validate", function () {
  const paid = this.payments.reduce((total, p) => total + (p.amount || 0), 0);

  if (paid > this.amount) {
    this.invalidate("payments", "Payments cannot be more than the invoice amount");
  }

  if (paid === 0) this.status = "unpaid";
  else if (paid < this.amount) this.status = "partial";
  else this.status = "paid";
});

module.exports = mongoose.model("Invoice", invoiceSchema);