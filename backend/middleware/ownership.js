const Project = require("../models/Project");
const ApiError = require("../utils/apiError");

// Returns the project if it exists and this user is allowed to see it
exports.getProject = async (req, projectId) => {
  const filter = { _id: String(projectId) };
  if (req.user.role === "customer") filter.customerId = req.user._id;
  const project = await Project.findOne(filter);
  if (!project) throw new ApiError(404, "Project not found");
  return project;
};

// Filter for lists: admin sees all, customer only their own projects
exports.projectScope = async (req) => {
  const { projectId } = req.query;
  if (projectId) return { projectId: (await exports.getProject(req, projectId))._id };
  if (req.user.role === "admin") return {};
  const ids = await Project.find({ customerId: req.user._id }).distinct("_id");
  return { projectId: { $in: ids } };
};

// One document that belongs to a project
exports.getOwned = async (req, Model, extra = {}) => {
  const doc = await Model.findOne({ _id: req.params.id, ...extra });
  if (!doc) throw new ApiError(404, "Record not found");
  await exports.getProject(req, doc.projectId);
  return doc;
};
