const path = require("path");
const Progress = require("../models/Progress");
const ApiError = require("../utils/apiError");
const { getProject, projectScope, getOwned } = require("../middleware/ownership");

exports.list = async (req, res) => res.json(await Progress.find(await projectScope(req)).sort("date"));
exports.get = async (req, res) => res.json(await getOwned(req, Progress));
exports.create = async (req, res) => {
  await getProject(req, req.body.projectId);
  res.status(201).json(await Progress.create({ status: "pending", date: new Date(), ...req.body, photos: [] }));
};
exports.update = async (req, res) => res.json(await (await getOwned(req, Progress)).set(req.body).save());
exports.addPhotos = async (req, res) => {
  if (!req.files?.length) throw new ApiError(400, "Select at least one photo");
  const doc = await getOwned(req, Progress);
  doc.photos.push(...req.files.map((f) => `uploads/site-photos/${f.filename}`));
  res.json(await doc.save());
};
exports.photo = async (req, res) => {
  const doc = await getOwned(req, Progress);
  const url = doc.photos[Number(req.params.index)];
  if (!url) throw new ApiError(404, "Photo not found");
  if (!url.startsWith("uploads/")) return res.json({ url });
  res.sendFile(path.basename(url), { root: path.join(__dirname, "..", "uploads", "site-photos") });
};
