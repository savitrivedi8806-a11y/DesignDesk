exports.login = {
  email: { type: "email", required: true },
  password: { type: "string", required: true },
};
exports.changePassword = {
  currentPassword: { type: "string", required: true },
  newPassword: { type: "string", required: true, min: 8 },
};
