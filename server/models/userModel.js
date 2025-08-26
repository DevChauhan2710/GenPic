import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    creditBalance: {type: Number, default: 5},
})


//If the "user" model already exists, reuse it.
const userModel = mongoose.models.user || mongoose.model("user", userSchema);

//from here we are exporting the userModel
export default userModel;