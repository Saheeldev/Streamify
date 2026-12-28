const express = require("express");
const chatContoller = require("../controllers/chat.controller");
const { protectedRoute } = require("../middleware/auth.middleware");
const router = express.Router();

router.get("/token",protectedRoute,chatContoller.getStreamToken);

module.exports = router;