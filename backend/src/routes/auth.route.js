const express = require("express")
const authController = require("../controllers/auth.contoller");
const { protectedRoute } = require("../middleware/auth.middleware");

const router = express.Router();


router.post("/signup", authController.signup);
router.post("/login", authController.login);
router.post("/logout", authController.logout);

router.post("/onboarding",protectedRoute ,authController.onboard);

module.exports = router;