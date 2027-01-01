const ApiError = require("../utils/apiError");

const authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : next(new ApiError(403, "You do not have permission"));

exports.adminOnly = authorize("admin");
exports.customerOnly = authorize("customer");
