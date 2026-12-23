const userModel = require("../models/user.model")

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

        const existingUser = userModel.findOne({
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

        const newUser = new userModel.create({
            email,
            fullName,
            password,
            profilePic: randomAvatar,
        })
    }
    catch(err){

    }
    
}

async function login(req,res){
    res.send("Login route");
}

function logout(req,res){
    res.send("Logout route");
}

module.exports = {
    signup,
    login,
    logout,
}