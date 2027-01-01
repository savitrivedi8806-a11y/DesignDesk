const profile = {
  name: { type: "string", required: true },
  email: { type: "email", required: true },
  phone: { type: "string" },
  address: { type: "string" },
};
exports.profile = profile;
exports.create = { ...profile, password: { type: "string", required: true, min: 8 } };
exports.update = { ...profile, isActive: { type: "boolean" } };
