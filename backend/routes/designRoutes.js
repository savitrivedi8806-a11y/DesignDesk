const router = require("express").Router();
const c = require("../controllers/designController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly, customerOnly } = require("../middleware/roleMiddleware");
const validate = require("../middleware/validate");
const { designUpload } = require("../middleware/uploadMiddleware");

router.use(protect);
const fields = {
  title: { type: "string", required: true },
  type: { type: "string", required: true, enum: ["layout", "3d"] },
};
const create = { projectId: { type: "id", required: true }, ...fields };
const review = { status: { type: "string", required: true, enum: ["approved", "changes requested"] } };
const upload = designUpload.single("file");

router.route("/").get(c.list).post(adminOnly, upload, validate(create), c.create);
router.route("/:id").get(c.get)
  .put(adminOnly, upload, validate(fields, { partial: true }), c.update)
  .delete(adminOnly, c.remove);
router.get("/:id/file", c.file);
router.patch("/:id/send", adminOnly, c.send);
router.patch("/:id/respond", customerOnly, validate(review), c.respond);

module.exports = router;
