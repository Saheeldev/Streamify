const express = require("express")
require('dotenv').config()
const cookieParser = require("cookie-parser")

const app = express();
const authRoutes = require("./src/routes/auth.route");
const userRoutes = require("./src/routes/user.route");
const chatRoutes = require("./src/routes/chat.route");
const cors = require("cors");

const connectDB = require("./src/db/db");
connectDB();

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true, //allow frontend to send cookiers
}))

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth",authRoutes);
app.use("/api/users",userRoutes);
app.use("/api/chat", chatRoutes);

const PORT = process.env.PORT;
app.listen(PORT,()=>{
    console.log("Server has Started");
})
