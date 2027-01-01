exports.create = {
  projectId: { type: "id", required: true },
  designId: { type: "id" },
  description: { type: "string", required: true },
};
exports.edit = { description: { type: "string", required: true } };
exports.reply = {
  adminReply: { type: "string" },
  status: { type: "string", enum: ["pending", "accepted", "rejected", "done"] },
};
