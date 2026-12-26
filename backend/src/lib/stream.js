const {StreamChat} = require("stream-chat");
// require("dotenv").config();


const apiKey = process.env.STREAM_API_KEY;
const apiSecret = process.env.STREAM_SECRET_KEY;

if(!apiKey || !apiSecret)
{
    console.log("Stream API key or SECRET key is missing");
}

const streamClient = StreamChat.getInstance(apiKey,apiSecret);

const upsertStreamUser = async (userData) => {
    try {
        await streamClient.upsertUsers([userData]);
        return userData;
    } 
    catch (error) 
    {
        console.log(error);
        throw error;
    }
};

const generateStreamToken = (userId) => {};

module.exports = {
    generateStreamToken,
    upsertStreamUser
}
