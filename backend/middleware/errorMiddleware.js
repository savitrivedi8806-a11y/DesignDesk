const fs = require("fs");
const ApiError = require("../utils/apiError");

exports.notFound = (req, res, next) => next(new ApiError(404, `Route not found: ${req.originalUrl}`));

exports.errorHandler = (err, req, res, next) => {
  // remove files uploaded by a request that failed
  [req.file, ...(req.files || [])].filter(Boolean).forEach((f) => fs.unlink(f.path, () => {}));

  let status = err.status || 500;
  let message = err.message;
  if (err.name === "CastError") [status, message] = [400, `Invalid ${err.path}`];
  if (err.name === "ValidationError" || err.name === "MulterError") status = 400;
  if (err.code === 11000) [status, message] = [409, `${Object.keys(err.keyValue)[0]} already exists`];
  if (status === 500) {
    console.error(err);
    message = "Server error";
  }
  res.status(status).json({ message });
};
