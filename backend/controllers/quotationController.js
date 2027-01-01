const Quotation = require("../models/Quotation");
const ApiError = require("../utils/apiError");
const { getProject, projectScope, getOwned } = require("../middleware/ownership");

const total = (items) => items.reduce((sum, i) => sum + Number(i.quantity) * Number(i.price), 0);
const visible = (req) => (req.user.role === "customer" ? { status: { $ne: "draft" } } : {});

exports.list = async (req, res) => res.json(await Quotation.find({ ...(await projectScope(req)), ...visible(req) }));
exports.get = async (req, res) => res.json(await getOwned(req, Quotation, visible(req)));
exports.create = async (req, res) => {
  await getProject(req, req.body.projectId);
  res.status(201).json(
    await Quotation.create({ ...req.body, totalAmount: total(req.body.items), status: "draft" })
  );
};
exports.update = async (req, res) => {
  const doc = await getOwned(req, Quotation);
  if (doc.status === "approved") throw new ApiError(400, "Approved quotations cannot be edited");
  doc.set({ items: req.body.items, totalAmount: total(req.body.items), status: "draft" });
  res.json(await doc.save());
};
exports.send = async (req, res) => {
  const doc = await getOwned(req, Quotation);
  if (doc.status !== "draft") throw new ApiError(400, "Only draft quotations can be sent");
  res.json(await doc.set({ status: "sent" }).save());
};
exports.respond = async (req, res) => {
  const doc = await getOwned(req, Quotation, visible(req));
  if (doc.status !== "sent") throw new ApiError(400, "Quotation is not waiting for approval");
  res.json(await doc.set({ status: req.body.status }).save());
};
