const router = require("express").Router();
const c = require("../controllers/handoverController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly, customerOnly } = require("../middleware/roleMiddleware");
const validate = require("../middleware/validate");

router.use(protect);
const checklist = {
  type: "array",
  required: true,
  each: { item: { type: "string", required: true }, isDone: { type: "boolean" } },
};
const create = { projectId: { type: "id", required: true }, checklist };
const confirm = {
  rating: { type: "number", required: true, min: 1, max: 5 },
  feedback: { type: "string" },
};

router.route("/").get(c.list).post(adminOnly, validate(create), c.create);
router.route("/:id").get(c.get).put(adminOnly, validate({ checklist }), c.update);
router.patch("/:id/complete", adminOnly, c.complete);
router.patch("/:id/confirm", customerOnly, validate(confirm), c.confirm);

module.exports = router;
