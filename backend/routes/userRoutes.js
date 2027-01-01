const router = require("express").Router();
const c = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");
const validate = require("../middleware/validate");
const v = require("../validators/userValidator");
const auth = require("../validators/authValidator");

router.use(protect);
router.put("/me", validate(v.profile, { partial: true }), c.updateMe);
router.put("/me/password", validate(auth.changePassword), c.changePassword);

router.use(adminOnly);
router.route("/").get(c.list).post(validate(v.create), c.create);
router.route("/:id").get(c.get).put(validate(v.update, { partial: true }), c.update);
router.patch("/:id/deactivate", c.deactivate);

module.exports = router;
