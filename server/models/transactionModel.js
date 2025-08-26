import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
    userId :{type: String, required: true},
    plan :{type: String, required: true},
    amount :{type: Number, required: true},
    credits :{type: Number, required: true},
    payment :{type: Boolean, default: false},
    date :{type: Number},
})


//to reduce ...the re-render or calling the same model multipletimes
const transactionModel = mongoose.models.transaction || mongoose.model("transaction", transactionSchema);


//from here we are exporting the transactionModel!!!
export default transactionModel;