const router = require("express").Router();
const c = require("../controllers/changeRequestController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly, customerOnly } = require("../middleware/roleMiddleware");
const validate = require("../middleware/validate");
const v = require("../validators/changeRequestValidator");

router.use(protect);
router.route("/").get(c.list).post(customerOnly, validate(v.create), c.create);
router.route("/:id").get(c.get).put(customerOnly, validate(v.edit), c.edit);
router.patch("/:id/cancel", customerOnly, c.cancel);
router.patch("/:id/reply", adminOnly, validate(v.reply, { partial: true }), c.reply);

module.exports = router;
