module.exports = {
  customerId: { type: "id", required: true },
  meetingDate: { type: "date" },
  meetingNotes: { type: "string" },
  requirements: { type: "string" },
  budget: { type: "number", min: 0 },
  status: { type: "string", enum: ["new", "converted", "closed"] },
};
