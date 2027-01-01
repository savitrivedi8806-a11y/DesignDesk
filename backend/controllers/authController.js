const bcrypt = require("bcryptjs");
const User = require("../models/User");
const ApiError = require("../utils/apiError");
const asyncHandler = require("../utils/asyncHandler");
const generateToken = require("../utils/generateToken");
const hide = require("../utils/hideFields");

exports.login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() }).select("+password")
    || await User.findOne({ email: req.body.email }).select("+password");
  if (!user || !(await bcrypt.compare(req.body.password, user.password)))
    throw new ApiError(401, "Wrong email or password");
  if (user.isActive === false) throw new ApiError(403, "Account is deactivated");
  res.json({ token: generateToken(user), user: hide(user, ["password"]) });
});

exports.me = (req, res) => res.json(hide(req.user, ["password"])) ;