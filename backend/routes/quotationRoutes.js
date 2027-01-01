const router = require("express").Router();
const c = require("../controllers/quotationController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly, customerOnly } = require("../middleware/roleMiddleware");
const validate = require("../middleware/validate");
const v = require("../validators/quotationValidator");

router.use(protect);
router.route("/").get(c.list).post(adminOnly, validate(v.create), c.create);
router.route("/:id").get(c.get).put(adminOnly, validate(v.update), c.update);
router.patch("/:id/send", adminOnly, c.send);
router.patch("/:id/respond", customerOnly, validate(v.respond), c.respond);

module.exports = router;
