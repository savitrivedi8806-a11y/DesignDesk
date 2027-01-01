const items = {
  type: "array",
  required: true,
  each: {
    description: { type: "string", required: true },
    quantity: { type: "number", required: true, min: 1 },
    price: { type: "number", required: true, min: 0 },
  },
};
exports.create = { projectId: { type: "id", required: true }, items };
exports.update = { items };
exports.respond = { status: { type: "string", required: true, enum: ["approved", "rejected"] } };
