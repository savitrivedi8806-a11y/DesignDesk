const router = require("express").Router();
const c = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validate");
const v = require("../validators/authValidator");

router.post("/login", validate(v.login), c.login);
router.get("/me", protect, c.me);

module.exports = router;
