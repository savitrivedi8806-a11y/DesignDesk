exports.create = {
  projectId: { type: "id", required: true },
  amount: { type: "number", required: true, min: 1 },
  dueDate: { type: "date", required: true },
};
exports.payment = {
  amount: { type: "number", required: true, min: 1 },
  date: { type: "date" },
  method: { type: "string", required: true },
};
