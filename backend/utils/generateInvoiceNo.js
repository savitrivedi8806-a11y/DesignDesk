const crypto = require("crypto");
module.exports = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `INV-${date}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
};
