const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const ApiError = require("../utils/apiError");

const makeUpload = (folder, allowed) => {
  const dir = path.join(__dirname, "..", "uploads", folder);
  fs.mkdirSync(dir, { recursive: true });
  return multer({
    storage: multer.diskStorage({
      destination: dir,
      filename: (req, file, cb) =>
        cb(null, `${Date.now()}-${crypto.randomBytes(4).toString("hex")}${path.extname(file.originalname).toLowerCase()}`),
    }),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) =>
      allowed.includes(path.extname(file.originalname).toLowerCase())
        ? cb(null, true)
        : cb(new ApiError(400, `Allowed file types: ${allowed.join(", ")}`)),
  });
};

const images = [".jpg", ".jpeg", ".png", ".webp"];
exports.designUpload = makeUpload("designs", [...images, ".pdf"]);
exports.photoUpload = makeUpload("site-photos", images);
