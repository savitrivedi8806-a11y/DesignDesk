const ChangeRequest = require("../models/ChangeRequest");
const Design = require("../models/Design");
const ApiError = require("../utils/apiError");
const { getProject, projectScope, getOwned } = require("../middleware/ownership");

const pending = async (req) => {
  const doc = await getOwned(req, ChangeRequest, { customerId: req.user._id });
  if (doc.status !== "pending") throw new ApiError(400, "Only pending requests can be changed");
  return doc;
};

exports.list = async (req, res) => res.json(await ChangeRequest.find(await projectScope(req)).sort("-_id"));
exports.get = async (req, res) => res.json(await getOwned(req, ChangeRequest));
exports.create = async (req, res) => {
  const { projectId, designId } = req.body;
  await getProject(req, projectId);
  if (designId && !(await Design.exists({ _id: designId, projectId, status: { $ne: "draft" } })))
    throw new ApiError(400, "Design not found in this project");
  res.status(201).json(await ChangeRequest.create({ ...req.body, customerId: req.user._id, status: "pending" }));
};
exports.edit = async (req, res) => res.json(await (await pending(req)).set(req.body).save());
exports.cancel = async (req, res) => res.json(await (await pending(req)).set({ status: "cancelled" }).save());
exports.reply = async (req, res) => {
  const doc = await getOwned(req, ChangeRequest);
  if (doc.status === "cancelled") throw new ApiError(400, "Request was cancelled");
  res.json(await doc.set(req.body).save());
};
