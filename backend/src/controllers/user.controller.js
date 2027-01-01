const userModel = require("../models/user.model");
const friendRequestModel = require("../models/friendrequest.model");

async function getRecommendedUsers(req,res){
    try {
        const currentUserId = req.user.id;
        const currentUser = req.user;

        const recommendedUsers = await userModel.find({
            $and : [
                { _id: {$ne: currentUserId}},
                { _id: {$nin: currentUser.friends}},
                {isOnboarded: true}, 

            ],
        });
        res.status(200).json(recommendedUsers);
    } 
    catch (error) 
    {
        console.error("Error in getRecommendedUsers controller", error.message);
        res.status(500).json({
            message:"Internal server Error"
        })
    }
}

async function getMyFriends(req,res){
    try {
        const user = await userModel.findById(req.user.id)
        .select("friends")
        .populate("friends","fullName profilePic nativeLanguage learningLanguage");

        res.status(200).json(user.friends)
        
    } catch (error) {
        console.error("Error in getMyFriends controller: ",error.message);
        res.status(500).json({
            message:"Internal Server Error"
        });
    }
}

async function sendFriendRequest(req,res){
    try {
        const myId = req.user.id;
        const {id:recipientId} = req.params; //here id from the quesry is renamed with recipientId

        //Preventing sending request to our selves
        if(myId === recipientId){
            return res.status(400).json({
                message:"You cant send friend request to yourself"
            })
        }

        const recipient = await userModel.findById(recipientId)
        if(!recipient)
        {
            return res.status(404).json({
                message:"Recepient not found"
            })
        }

        //Check if user is already friends
        if(recipient.friends.includes(myId))
        {
            return res.status(400).json({
                message:"You are already friend with this user"
            })
        }

        //Check if a req already exists
        const existingRequest = await friendRequestModel.findOne({
            $or: [
                {sender:myId, recipient: recipientId},
                {sender: recipientId, recipient: myId},
            ],
        });

        if(existingRequest)
        {
            return res.status(400).json({
                message:"A friend request already exists bewteen you and the user"
            });
        }

        const friendRequest = await friendRequestModel.create({
            sender: myId,
            recipient: recipientId
        });

        res.status(201).json({
            message:"Internal Server Error"
        });
    } 
    catch (error) 
    {
        console.error("Error in sendFriendRequest controller",error.message);
        res.status(500).json({
            messgae: "Internal Server error"
        });
        
    }
}

async function acceptFriendRequest(req,res){
    try {
        const {id:requestId} = req.params

        const friendrequest = await friendRequestModel.findById(requestId);

        if(!friendrequest)
        {
           return res.status(404).json({
            message:"Friend request not found"
           });
        }

        if(friendrequest.recipient.toString() !== req.user.id)
        {
            return res.status(403).json({
                message:"You are not authorized to accept"
            })
        }

        friendrequest.status = "accepted";
        await friendrequest.save();

        //Add each other to thier friends list
        //$addToSet: adds elements to an array only if they do not already exists
        await userModel.findByIdAndUpdate(friendrequest.sender,{
            $addToSet: {friends: friendrequest.recipient},
        });

        await userModel.findByIdAndUpdate(friendrequest.recipient,{
            $addToSet: {friends: friendrequest.sender},
        });

    } catch (error) 
    {
        console.error("Error in acceptFriendRequest controller", error.message);
        res.status(500).json({
            message:"Internal Server Error"
        });  
    }
}

async function getFriendRequests(req,res)
{
    try {
        const incomingReqs = await friendRequestModel.find({
            recipient: req.user.id,
            status: "pending",
        }).populate("sender","fullName profilePic nativeLanguage learningLanguage");

        const acceptedReqs = await friendRequestModel.find({
            sender: req.user.id,
            status: "accepted",
        }).populate("recipient", "fullName profilePic");

        res.status(200).json({
            incomingReqs, acceptedReqs
        });
    } 
    catch (error) 
    {
        console.error("Error in getFriendRequests controller", error.message);
        res.status(500).json({
            message:"Internal Server Error"
        });
    }
}

async function getOutgoingFriendReqs(req,res){
    try {
        const outgoingReqs = await friendRequestModel.find({
            sender: req.user.id,
            status:"pending",
        }).populate("recipient","fullName profilePic nativeLanguage learningLanguage");

        res.status(200).json({
            outgoingReqs
        })
    } 
    catch (error) 
    {
        console.error("Error in getOutgoingFriendRequests controller", error.message);
        res.status(500).json({
            message:"Internal Server Error"
        });
    }
}

module.exports = {
    getRecommendedUsers,
    getMyFriends,
    sendFriendRequest,
    acceptFriendRequest,
    getFriendRequests,
    getOutgoingFriendReqs,
}
