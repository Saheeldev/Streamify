const express = require("express")
require('dotenv').config()

const app = express();
const authRoutes = require("./src/routes/auth.route");
const connectDB = require("./src/db/db");

const PORT = process.env.PORT;

connectDB();

app.use(express.json());
app.use("/api/auth",authRoutes);


app.listen(PORT,()=>{
    console.log("Server has Started");
})
