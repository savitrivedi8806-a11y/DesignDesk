const router = require("express").Router();
const c = require("../controllers/expenseController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");
const validate = require("../middleware/validate");

router.use(protect);
const fields = {
  projectId: { type: "id", required: true },
  title: { type: "string", required: true },
  category: { type: "string", required: true, enum: ["material", "labour", "transport"] },
  amount: { type: "number", required: true, min: 0 },
  date: { type: "date" },
};

router.use(adminOnly);
router.get("/report", c.report);
router.route("/").get(c.list).post(validate(fields), c.create);
router.route("/:id").get(c.get).put(validate(fields, { partial: true }), c.update).delete(c.remove);

module.exports = router;
