const project = {
  title: { type: "string", required: true },
  customerId: { type: "id", required: true },
  enquiryId: { type: "id" },
  siteAddress: { type: "string" },
  startDate: { type: "date" },
  endDate: { type: "date" },
  status: { type: "string", enum: ["planning", "ongoing", "completed"] },
};
exports.project = project;
exports.designer = {
  designerName: { type: "string", required: true },
  designerPhone: { type: "string", required: true },
};
