const Project = require("../models/Project");
const Enquiry = require("../models/Enquiry");
const User = require("../models/User");
const ApiError = require("../utils/apiError");
const { getProject } = require("../middleware/ownership");

const check = async (data) => {
  if (!(await User.exists({ _id: data.customerId, role: "customer" }))) throw new ApiError(400, "Customer not found");
  if (data.enquiryId && !(await Enquiry.exists({ _id: data.enquiryId, customerId: data.customerId })))
    throw new ApiError(400, "Enquiry does not belong to this customer");
  if (data.startDate && data.endDate && new Date(data.endDate) < new Date(data.startDate))
    throw new ApiError(400, "endDate cannot be before startDate");
};

exports.list = async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { customerId: req.user._id };
  res.json(await Project.find(filter).sort("-_id"));
};
exports.get = async (req, res) => res.json(await getProject(req, req.params.id));
exports.create = async (req, res) => {
  await check(req.body);
  const project = await Project.create({ status: "planning", ...req.body });
  if (project.enquiryId) await Enquiry.updateOne({ _id: project.enquiryId }, { status: "converted" });
  res.status(201).json(project);
};
exports.update = async (req, res) => {
  const project = await getProject(req, req.params.id);
  project.set(req.body);
  await check(project);
  res.json(await project.save());
};
const patch = (getData) => async (req, res) => {
  const project = await getProject(req, req.params.id);
  res.json(await project.set(getData(req)).save());
};
exports.archive = patch(() => ({ isArchived: true }));
exports.setDesigner = patch((req) => req.body);
exports.removeDesigner = patch(() => ({ designerName: undefined, designerPhone: undefined }));
