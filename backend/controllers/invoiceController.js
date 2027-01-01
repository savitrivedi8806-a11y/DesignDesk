const Invoice = require("../models/Invoice");
const ApiError = require("../utils/apiError");
const generateInvoiceNo = require("../utils/generateInvoiceNo");
const { getProject, projectScope, getOwned } = require("../middleware/ownership");

exports.list = async (req, res) => res.json(await Invoice.find(await projectScope(req)).sort("-dueDate"));
exports.get = async (req, res) => res.json(await getOwned(req, Invoice));
exports.create = async (req, res) => {
  await getProject(req, req.body.projectId);
  res.status(201).json(
    await Invoice.create({ ...req.body, invoiceNo: generateInvoiceNo(), payments: [], status: "unpaid" })
  );
};
exports.addPayment = async (req, res) => {
  const invoice = await getOwned(req, Invoice);
  const round = (n) => Math.round(n * 100) / 100;
  const paid = round(invoice.payments.reduce((sum, p) => sum + p.amount, 0));
  const now = round(paid + Number(req.body.amount));
  if (now > invoice.amount) throw new ApiError(400, `Only ${round(invoice.amount - paid)} is pending`);
  invoice.payments.push({ date: new Date(), ...req.body });
  invoice.status = now >= invoice.amount ? "paid" : "partial";
  res.json(await invoice.save());
};
