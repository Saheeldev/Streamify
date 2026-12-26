const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
 
    fullName:{
        type:String,
        required:true,
    },

    email:{
        type:String,
        required: true,
        unique: true,
    },

    password:{
        type: String,
        required: true,
        minlength:6,
        select: false
    },

    bio:{
        type: String,
        default:""
    },

    profilePic:{
        type: String,
        default:""
    },

    nativeLanguage:{
        type: String,
        default:""
    },

    learingLanguage:{
        type: String,
        default:""
    },

    location:{
        type: String,
        default:""
    },

    isOnborded:{
        type: Boolean,
        default: false,
    },

    friends : [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user"
        }
    ],

},{timestamps:true})


userSchema.pre("save", async function(next){
   
    if(!this.isModified("password")) return next();

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password,salt);

        next()
    } catch (error) {
        next(error)
    }
})

userSchema.methods.matchPassword = async function (enteredPassword) {
    const isPasswordCorrect = await bcrypt.compare(enteredPassword,this.password);
    return isPasswordCorrect;
}

const user = mongoose.model("user", userSchema);

module.exports = user; 
