const Handover = require("../models/Handover");
const Project = require("../models/Project");
const ApiError = require("../utils/apiError");
const { getProject, projectScope, getOwned } = require("../middleware/ownership");

exports.list = async (req, res) => res.json(await Handover.find(await projectScope(req)));
exports.get = async (req, res) => res.json(await getOwned(req, Handover));
exports.create = async (req, res) => {
  await getProject(req, req.body.projectId);
  if (await Handover.exists({ projectId: req.body.projectId }))
    throw new ApiError(409, "Checklist already exists for this project");
  res.status(201).json(await Handover.create({ ...req.body, customerConfirmed: false }));
};
exports.update = async (req, res) => {
  const doc = await getOwned(req, Handover);
  if (doc.customerConfirmed) throw new ApiError(400, "Handover is already confirmed");
  res.json(await doc.set(req.body).save());
};
exports.complete = async (req, res) => {
  const doc = await getOwned(req, Handover);
  if (!doc.checklist.length || doc.checklist.some((c) => !c.isDone))
    throw new ApiError(400, "Finish all checklist items first");
  await Project.updateOne({ _id: doc.projectId }, { status: "completed", endDate: new Date() });
  res.json(await doc.set({ handoverDate: new Date() }).save());
};
exports.confirm = async (req, res) => {
  const doc = await getOwned(req, Handover);
  if (!(await Project.exists({ _id: doc.projectId, status: "completed" })))
    throw new ApiError(400, "Project is not marked complete yet");
  if (doc.customerConfirmed) throw new ApiError(400, "Handover is already confirmed");
  res.json(await doc.set({ ...req.body, customerConfirmed: true }).save());
};
