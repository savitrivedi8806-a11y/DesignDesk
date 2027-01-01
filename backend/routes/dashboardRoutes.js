const router = require("express").Router();
const c = require("../controllers/dashboardController");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);
router.get("/", c.summary);

module.exports = router;
