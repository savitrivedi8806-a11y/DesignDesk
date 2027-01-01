const router = require("express").Router();
const c = require("../controllers/projectController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");
const validate = require("../middleware/validate");
const v = require("../validators/projectValidator");

router.use(protect);
router.route("/").get(c.list).post(adminOnly, validate(v.project), c.create);
router.route("/:id").get(c.get).put(adminOnly, validate(v.project, { partial: true }), c.update);
router.patch("/:id/archive", adminOnly, c.archive);
router.route("/:id/designer")
  .put(adminOnly, validate(v.designer), c.setDesigner)
  .delete(adminOnly, c.removeDesigner);

module.exports = router;
