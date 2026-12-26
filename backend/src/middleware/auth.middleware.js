const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");


const protectedRoute = async (req,res,next) =>{
    try {
        const token = req.cookies.token;

        if(!token)
        {
            return res.status(401).json({
                message:"Unauthorized - No token provided"
            })
        }

        const decoded  = jwt.verify(token,process.env.JWT_SECRET_KEY);

        if(!decoded)
        {
            return res.status(401).json({
                message:"Unauthorized- Invalid Token"
            });
        }

        const user = await userModel.findById(decoded.userId).select("-password");

        if(!user)
        {
            return res.status(401).json({
                message:"Unauthorized - User not found"
            });
        }

        req.user = user;

        next();

    } 
    catch (error) 
    {
        console.log("Error in protected route")
        res.status(500).json({
            message:"Internal Server Error"
        });
    }
}


module.exports = {
    protectedRoute
}