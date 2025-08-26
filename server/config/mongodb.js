//creating connection with MongoDB! 
import mongoose from "mongoose";

const connectDB = async () => {

        mongoose.connection.on('connected', ()=>{
           console.log("✅ Database Connected Successfully"); 
        })
        await mongoose.connect(`${process.env.MONGODB_URL}/GenPic`)

        
}

//here we export the connectDB to the main server.js file
export default connectDB;