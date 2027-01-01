const ProjectMaterial = require("../models/ProjectMaterial");
const Material = require("../models/Material");
const ApiError = require("../utils/apiError");
const hide = require("../utils/hideFields");
const { getProject, projectScope, getOwned } = require("../middleware/ownership");

const secret = ["costPrice", "supplierName", "supplierPhone", "stockQty"];

// reduces stock (negative qty puts it back)
const takeStock = async (materialId, qty) => {
  const ok = await Material.findOneAndUpdate(
    { _id: materialId, stockQty: { $gte: qty } },
    { $inc: { stockQty: -qty } }
  );
  if (!ok) throw new ApiError(400, "Material not found or not enough stock");
};

exports.list = async (req, res) => {
  const rows = await ProjectMaterial.find(await projectScope(req)).populate("materialId");
  if (req.user.role === "admin") return res.json(rows);
  res.json(rows.map((r) => ({ ...r.toObject(), materialId: r.materialId && hide(r.materialId, secret) })));
};
exports.assign = async (req, res) => {
  await getProject(req, req.body.projectId);
  await takeStock(req.body.materialId, Number(req.body.quantity));
  res.status(201).json(await ProjectMaterial.create(req.body));
};
exports.update = async (req, res) => {
  const row = await getOwned(req, ProjectMaterial);
  const extra = Number(req.body.quantity) - row.quantity;
  if (extra > 0) await takeStock(row.materialId, extra);
  else await Material.updateOne({ _id: row.materialId }, { $inc: { stockQty: -extra } });
  res.json(await row.set(req.body).save());
};
exports.remove = async (req, res) => {
  const row = await getOwned(req, ProjectMaterial);
  await row.deleteOne();
  await Material.updateOne({ _id: row.materialId }, { $inc: { stockQty: row.quantity } });
  res.json({ message: "Material removed from project" });
};
