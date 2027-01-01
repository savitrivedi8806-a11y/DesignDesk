const router = require("express").Router();
const c = require("../controllers/enquiryController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly, customerOnly } = require("../middleware/roleMiddleware");
const validate = require("../middleware/validate");
const v = require("../validators/enquiryValidator");

router.use(protect);
router.get("/mine", customerOnly, c.mine);

router.use(adminOnly);
router.route("/").get(c.list).post(validate(v), c.create);
router.route("/:id").get(c.get).put(validate(v, { partial: true }), c.update).delete(c.remove);

module.exports = router;
