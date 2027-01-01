const router = require("express").Router();
const c = require("../controllers/projectMaterialController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");
const validate = require("../middleware/validate");

router.use(protect);
const quantity = { type: "number", required: true, min: 1 };
const create = {
  projectId: { type: "id", required: true },
  materialId: { type: "id", required: true },
  quantity,
};

router.route("/").get(c.list).post(adminOnly, validate(create), c.assign);
router.route("/:id").put(adminOnly, validate({ quantity }), c.update).delete(adminOnly, c.remove);

module.exports = router;
