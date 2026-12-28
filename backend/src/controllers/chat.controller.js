const { generateStreamToken } = require("../lib/stream")
const user = require("../models/user.model")

async function getStreamToken(req,res){
    try {
        const token = generateStreamToken(req.user.id);

        res.status(200).json({token});
    } 
    catch (error) 
    {
        console.log("Error in getStreamToken Controller",error.message);
        res.status(500).json({
            message:"Internal Server Error"
        });        
    }
}


module.exports ={
    getStreamToken,
}