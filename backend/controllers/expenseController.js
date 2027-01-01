const Expense = require("../models/Expense");
const { getProject, projectScope, getOwned } = require("../middleware/ownership");

exports.list = async (req, res) => res.json(await Expense.find(await projectScope(req)).sort("-date"));
exports.get = async (req, res) => res.json(await getOwned(req, Expense));
exports.create = async (req, res) => {
  await getProject(req, req.body.projectId);
  res.status(201).json(await Expense.create({ date: new Date(), ...req.body }));
};
exports.update = async (req, res) => {
  const doc = await getOwned(req, Expense);
  if (req.body.projectId) await getProject(req, req.body.projectId);
  res.json(await doc.set(req.body).save());
};
exports.remove = async (req, res) => {
  await (await getOwned(req, Expense)).deleteOne();
  res.json({ message: "Expense deleted" });
};
exports.report = async (req, res) => {
  const match = await projectScope(req);
  res.json(await Expense.aggregate([
    { $match: match },
    { $group: { _id: { projectId: "$projectId", category: "$category" }, total: { $sum: "$amount" } } },
  ]));
};
