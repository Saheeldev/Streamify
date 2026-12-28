const express = require("express");
const { protectedRoute } = require("../middleware/auth.middleware");
const userController = require("../controllers/user.controller");

const router = express.Router();

router.use(protectedRoute);

router.get("/",userController.getRecommendedUsers)

router.get("/friends", userController.getMyFriends);
router.post("/friend-request/:id",userController.sendFriendRequest);
router.put("/friend-request/:id/accept",userController.acceptFriendRequest);

router.get("/friends-requests", userController.getFriendRequests);
router.get("/outgoing-friend-requests", userController.getOutgoingFriendReqs);

module.exports = router;