const Material = require("../models/Material");
const ProjectMaterial = require("../models/ProjectMaterial");
const ApiError = require("../utils/apiError");

const find = async (id) => {
  const doc = await Material.findById(id);
  if (!doc) throw new ApiError(404, "Material not found");
  return doc;
};
exports.list = async (req, res) => res.json(await Material.find().sort("name"));
exports.get = async (req, res) => res.json(await find(req.params.id));
exports.create = async (req, res) => res.status(201).json(await Material.create(req.body));
exports.update = async (req, res) => res.json(await (await find(req.params.id)).set(req.body).save());
exports.remove = async (req, res) => {
  const doc = await find(req.params.id);
  if (await ProjectMaterial.exists({ materialId: doc._id }))
    throw new ApiError(400, "Material is assigned to a project");
  await doc.deleteOne();
  res.json({ message: "Material deleted" });
};
