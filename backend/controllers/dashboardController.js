const Project = require("../models/Project");
const Expense = require("../models/Expense");
const ChangeRequest = require("../models/ChangeRequest");
const Design = require("../models/Design");
const Quotation = require("../models/Quotation");
const { projectScope } = require("../middleware/ownership");

exports.summary = async (req, res) => {
  if (req.user.role === "admin") {
    const [projects, expenses, pendingRequests] = await Promise.all([
      Project.find({ isArchived: { $ne: true } }).select("title status"),
      Expense.aggregate([{ $group: { _id: null, total: { $sum: "$amount" } } }]),
      ChangeRequest.find({ status: "pending" }),
    ]);
    return res.json({ projects, totalExpenses: expenses[0]?.total || 0, pendingRequests });
  }
  const scope = await projectScope(req);
  const [projects, designs, quotations] = await Promise.all([
    Project.find({ customerId: req.user._id }).select("title status"),
    Design.find({ ...scope, status: "in review" }),
    Quotation.find({ ...scope, status: "sent" }),
  ]);
  res.json({ projects, pendingApprovals: { designs, quotations } });
};
