const router = require("express").Router();
const c = require("../controllers/materialController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");
const validate = require("../middleware/validate");

router.use(protect);
const fields = {
  name: { type: "string", required: true },
  category: { type: "string" },
  unit: { type: "string", enum: ["piece", "sq ft", "litre"] },
  stockQty: { type: "number", min: 0 },
  costPrice: { type: "number", min: 0 },
  supplierName: { type: "string" },
  supplierPhone: { type: "string" },
};

router.use(adminOnly);
router.route("/").get(c.list).post(validate(fields), c.create);
router.route("/:id").get(c.get).put(validate(fields, { partial: true }), c.update).delete(c.remove);

module.exports = router;
