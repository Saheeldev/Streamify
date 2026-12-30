const { upsertStreamUser } = require("../lib/stream");
const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");

async function signup(req,res){
    const {fullName,email,password} = req.body;

    try{
        if(!email || !password || !fullName)
        {
            return res.status(400).json({
                message:"All Fields are required"
            });
        }

        if(password.length < 6)
        {
            return res.status(400).json({
                message:"Password must be atleast 6 characters"
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if(!emailRegex.test(email)){
            return res.status(400).json({
                message:"Invalid email format"
            });
        }

        const existingUser = await userModel.findOne({
            email
        })

        if(existingUser)
        {
            return res.status(400).json({
                message:"Email already exists!"
            })
        }

        const idx = Math.floor(Math.random() *100) +1;
        const randomAvatar = `https://avatar.shifaul.dev/avatar/${idx}`;

        const newUser = await userModel.create({
            email,
            fullName,
            password,
            profilePic: randomAvatar,
        });

        try 
        {
            await upsertStreamUser({
                id:newUser._id.toString(),
                name: newUser.fullName,
                image: newUser.profilePic || "",
            })
            console.log("Stream Created");
        } 
        catch (error) 
        {   
            console.log("Error in Stream: ",error);
        }

        const token = jwt.sign({userId: newUser._id},process.env.JWT_SECRET_KEY,{
            expiresIn:"7d"
        });

        res.cookie("token",token,{
            maxAge: 7*24*60*60*1000,
            httpOnly: true, //This is for preventing XSS attacks
            sameSite: "strict", //This is for preventing CSRF attacks
            secure:process.env.NODE_ENV === 'production',
        })

        res.status(201).json({
            success:true,
            user:newUser,
        })
    }
    catch(err){
        console.log("Error is signup: ",err);
        res.status(500).json({
            message:"Interval Server Error"
        })
    }
    
}

async function login(req,res){
    
    try {
        const {email,password} = req.body;

        if(!email || !password)
        {
            return res.status(401).json({
                message: "All feilds are required"
            });
        }

        const user = await userModel.findOne({ email }).select("+password");

        if(!user) return res.status(401).json({
            message: "Invalid credentials"
        })

        const isPasswordCorrect = await user.matchPassword(password);

        if(!isPasswordCorrect)
        {
            return res.status(401).json({
                message: "Invalid credentails"
            })
        }

        const token = jwt.sign({userId: user._id},process.env.JWT_SECRET_KEY,{
            expiresIn:"7d"
        });

        res.cookie("token",token,{
            maxAge: 7*24*60*60*1000,
            httpOnly: true, //This is for preventing XSS attacks
            sameSite: "strict", //This is for preventing CSRF attacks
            secure:process.env.NODE_ENV === 'production',
        })

        const userResponse = user.toObject();
        delete userResponse.password;

        res.status(200).json({
            success: true,
            userResponse
        })
    } 
    catch (err) 
    {
        console.log("Error in login controller", err.message);
        res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

function logout(req,res){
   res.clearCookie("token")
   res.status(200).json({
    success: true,
    message: "Logout successful"
   })
}


async function onboard(req,res){
    try {
        const userId = req.user._id;

        const{fullName, bio, nativeLanguage, learningLanguage, location} = req.body;

        if(!fullName || !bio || !nativeLanguage || !learningLanguage || !location)
        {
            return res.status(400).json({
                message:"All fields are required",
                missingFields: [
                    !fullName && "fullName",
                    !bio && "bio",
                    !nativeLanguage && "nativeLanguage",
                    !learningLanguage && "learningLanguage",
                    !location && "location",
                ].filter(Boolean),
            })
        }

        const updatedUser = await userModel.findByIdAndUpdate(userId,{
            ...req.body,
            isOnboarded: true,
        },{new:true});

        if(!updatedUser) return res.status(404).json({ message: "User not found"});
        
        try {
                
            await upsertStreamUser({
                id: updatedUser._id.toString(),
                name: updatedUser.fullName,
                image: updatedUser.profilePic || "",
            })
            console.log("Stream updated after onboarding");
        } 
        catch (Streamerror) {
            console.log("Error updating Stream while onBoarding : ",Streamerror);
        }

        res.status(200).json({ success: true, user: updatedUser});

    } 
    catch (error) 
    {
        console.error("Onboarding error: ",error);
        res.status(500).json({
            message:"Internal Server Error"
        })
    }
}


module.exports = {
    signup,
    login,
    logout,
    onboard
}