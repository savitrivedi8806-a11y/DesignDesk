const router = require("express").Router();
const c = require("../controllers/invoiceController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");
const validate = require("../middleware/validate");
const v = require("../validators/invoiceValidator");

router.use(protect);
router.route("/").get(c.list).post(adminOnly, validate(v.create), c.create);
router.get("/:id", c.get);
router.post("/:id/payments", adminOnly, validate(v.payment), c.addPayment);

module.exports = router;
