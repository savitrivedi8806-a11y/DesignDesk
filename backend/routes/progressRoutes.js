const router = require("express").Router();
const c = require("../controllers/progressController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");
const validate = require("../middleware/validate");
const { photoUpload } = require("../middleware/uploadMiddleware");

router.use(protect);
const fields = {
  stage: { type: "string", required: true },
  status: { type: "string", enum: ["pending", "ongoing", "done"] },
  date: { type: "date" },
};
const create = { projectId: { type: "id", required: true }, ...fields };

router.route("/").get(c.list).post(adminOnly, validate(create), c.create);
router.route("/:id").get(c.get).put(adminOnly, validate(fields, { partial: true }), c.update);
router.post("/:id/photos", adminOnly, photoUpload.array("photos", 10), c.addPhotos);
router.get("/:id/photos/:index", c.photo);

module.exports = router;
