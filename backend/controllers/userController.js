const bcrypt = require("bcryptjs");
const User = require("../models/User");
const ApiError = require("../utils/apiError");
const hide = require("../utils/hideFields");

const findCustomer = async (id) => {
  const user = await User.findOne({ _id: id, role: "customer" });
  if (!user) throw new ApiError(404, "Customer not found");
  return user;
};
const save = async (user, data) => {
  if (data.email) data.email = data.email.toLowerCase();
  user.set(data);
  await user.save();
  return hide(user, ["password"]);
};

exports.list = async (req, res) => res.json(await User.find({ role: "customer" }).select("-password"));
exports.get = async (req, res) => res.json(hide(await findCustomer(req.params.id), ["password"]));

exports.create = async (req, res) => {
  const password = await bcrypt.hash(req.body.password, 10);
  res.status(201).json(await save(new User(), { ...req.body, password, role: "customer", isActive: true }));
};
exports.update = async (req, res) => res.json(await save(await findCustomer(req.params.id), req.body));
exports.deactivate = async (req, res) =>
  res.json(await save(await findCustomer(req.params.id), { isActive: false }));

exports.updateMe = async (req, res) => res.json(await save(req.user, req.body));
exports.changePassword = async (req, res) => {
  const user = await User.findById(req.user._id).select("+password");
  if (!(await bcrypt.compare(req.body.currentPassword, user.password)))
    throw new ApiError(400, "Current password is wrong");
  user.password = await bcrypt.hash(req.body.newPassword, 10);
  await user.save();
  res.json({ message: "Password changed" });
};
