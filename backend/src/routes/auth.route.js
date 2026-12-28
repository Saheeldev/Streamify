const express = require("express")
const authController = require("../controllers/auth.controller");
const { protectedRoute } = require("../middleware/auth.middleware");

const router = express.Router();


router.post("/signup", authController.signup);
router.post("/login", authController.login);
router.post("/logout", authController.logout);

router.post("/onboarding",protectedRoute ,authController.onboard);

router.get("/me", protectedRoute, (req,res)=>{
    res.status(200).json({
        sucess:true,
        user:req.user,
    })
})

module.exports = router;