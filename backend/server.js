const express = require("express")
require('dotenv').config()
const cookieParser = require("cookie-parser")

const app = express();
const authRoutes = require("./src/routes/auth.route");
const connectDB = require("./src/db/db");

const PORT = process.env.PORT;

connectDB();

app.use(express.json());
app.use(cookieParser());
app.use("/api/auth",authRoutes);


app.listen(PORT,()=>{
    console.log("Server has Started");
})
