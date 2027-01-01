const mongoose = require("mongoose");
const ApiError = require("../utils/apiError");

const checks = {
  string: (v) => typeof v === "string",
  number: (v) => (typeof v === "number" || (typeof v === "string" && v.trim() !== "")) && Number.isFinite(Number(v)),
  boolean: (v) => typeof v === "boolean",
  date: (v) => typeof v === "string" && !isNaN(Date.parse(v)),
  id: (v) => typeof v === "string" && mongoose.isValidObjectId(v),
  email: (v) => typeof v === "string" && /^\S+@\S+\.\S+$/.test(v),
  array: (v) => Array.isArray(v) && v.length > 0,
};

// Checks each field and returns ONLY the fields named in the schema
function clean(data, schema, partial, prefix = "") {
  const out = {};
  for (const [key, rule] of Object.entries(schema)) {
    let value = data?.[key];
    if (typeof value === "string") value = value.trim();
    const name = prefix + key;
    if (value === undefined || value === null || value === "") {
      if (rule.required && (!partial || value !== undefined)) throw new ApiError(400, `${name} is required`);
      if (value === "" && rule.type === "string") out[key] = value;
      continue;
    }
    if (!checks[rule.type](value)) throw new ApiError(400, `${name} must be a valid ${rule.type}`);
    if (rule.enum && !rule.enum.includes(value)) throw new ApiError(400, `${name} must be one of: ${rule.enum.join(", ")}`);
    if (rule.min !== undefined && (rule.type === "string" ? value.length : Number(value)) < rule.min)
      throw new ApiError(400, `${name} is below the minimum of ${rule.min}`);
    if (rule.max !== undefined && Number(value) > rule.max) throw new ApiError(400, `${name} cannot exceed ${rule.max}`);
    out[key] = rule.each ? value.map((item, i) => clean(item, rule.each, false, `${name}[${i}].`)) : value;
  }
  return out;
}

module.exports = (schema, { partial = false } = {}) => (req, res, next) => {
  try {
    req.body = clean(req.body || {}, schema, partial);
    if (partial && !Object.keys(req.body).length && !req.file) throw new ApiError(400, "Nothing to update");
    next();
  } catch (err) {
    next(err);
  }
};
