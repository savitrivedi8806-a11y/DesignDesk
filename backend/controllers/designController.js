const fs = require("fs/promises");
const path = require("path");
const Design = require("../models/Design");
const ApiError = require("../utils/apiError");
const { getProject, projectScope, getOwned } = require("../middleware/ownership");

const root = path.join(__dirname, "..");
const fileUrl = (file) => `uploads/designs/${file.filename}`;
const removeFile = (url) =>
  url?.startsWith("uploads/") ? fs.unlink(path.join(root, url)).catch(() => {}) : null;
// customers never see drafts
const visible = (req) => (req.user.role === "customer" ? { status: { $ne: "draft" } } : {});

exports.list = async (req, res) => res.json(await Design.find({ ...(await projectScope(req)), ...visible(req) }));
exports.get = async (req, res) => res.json(await getOwned(req, Design, visible(req)));
exports.file = async (req, res) => {
  const design = await getOwned(req, Design, visible(req));
  if (!design.fileUrl?.startsWith("uploads/")) return res.json({ fileUrl: design.fileUrl });
  res.sendFile(path.basename(design.fileUrl), { root: path.join(root, "uploads", "designs") });
};
exports.create = async (req, res) => {
  if (!req.file) throw new ApiError(400, "Design file is required");
  await getProject(req, req.body.projectId);
  res.status(201).json(await Design.create({ ...req.body, fileUrl: fileUrl(req.file), status: "draft" }));
};
exports.update = async (req, res) => {
  const design = await getOwned(req, Design);
  const old = design.fileUrl;
  design.set(req.body);
  if (req.file) design.set({ fileUrl: fileUrl(req.file), status: "draft" });
  await design.save();
  if (req.file) await removeFile(old);
  res.json(design);
};
exports.send = async (req, res) => {
  const design = await getOwned(req, Design);
  if (design.status === "approved") throw new ApiError(400, "Design is already approved");
  res.json(await design.set({ status: "in review" }).save());
};
exports.respond = async (req, res) => {
  const design = await getOwned(req, Design, visible(req));
  if (design.status !== "in review") throw new ApiError(400, "Design is not waiting for review");
  res.json(await design.set({ status: req.body.status }).save());
};
exports.remove = async (req, res) => {
  const design = await getOwned(req, Design);
  await design.deleteOne();
  await removeFile(design.fileUrl);
  res.json({ message: "Design deleted" });
};
