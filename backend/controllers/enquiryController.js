const Enquiry = require("../models/Enquiry");
const User = require("../models/User");
const ApiError = require("../utils/apiError");

const checkCustomer = async (id) => {
  if (id && !(await User.exists({ _id: id, role: "customer" }))) throw new ApiError(400, "Customer not found");
};
const find = async (id) => {
  const doc = await Enquiry.findById(id);
  if (!doc) throw new ApiError(404, "Enquiry not found");
  return doc;
};

exports.list = async (req, res) => res.json(await Enquiry.find().populate("customerId", "name email phone"));
exports.get = async (req, res) => res.json(await find(req.params.id));
exports.mine = async (req, res) =>
  res.json(await Enquiry.find({ customerId: req.user._id }).select("requirements meetingDate"));
exports.create = async (req, res) => {
  await checkCustomer(req.body.customerId);
  res.status(201).json(await Enquiry.create({ status: "new", ...req.body }));
};
exports.update = async (req, res) => {
  await checkCustomer(req.body.customerId);
  const doc = await find(req.params.id);
  res.json(await doc.set(req.body).save());
};
exports.remove = async (req, res) => {
  await (await find(req.params.id)).deleteOne();
  res.json({ message: "Enquiry deleted" });
};
