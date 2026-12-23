const mongoose = require("mongoose");

const connectDB = async () =>{
    try {
        await mongoose.connect(process.env.MONGODB_URL);
        console.log("MongoDB Conencted")
    } catch (error) {
        console.log(error);
    }
}

module.exports = connectDB;