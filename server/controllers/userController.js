import userModel from "../models/userModel.js";
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import validator from 'validator';
import razorpay from 'razorpay';
import transactionModel from "../models/transactionModel.js";


//ye userRegister ka function hein
const registerUser = async (req, res) => {

    try {
        //from this we can use the all of this things
        const { name, email, password } = req.body;

        // checking for all data to register user
        if (!name || !email || !password) {
            return res.json({ success: false, message: 'Missing Details' })
        }

        // validating email format
        //ek hee email se to bar bar login nhi kr raha na! 
        if (!validator.isEmail(email)) { 
            return res.json({ success: false, message: "Please enter a valid email" })
        }

        // validating strong password
        if (password.length < 8) {
            return res.json({ success: false, message: "Please enter a strong password" })
        }

        // hashing user password
        const salt = await bcrypt.genSalt(10); 
        const hashedPassword = await bcrypt.hash(password, salt)


        //for access   
        const userData = {
            name,
            email,
            password: hashedPassword,
        }

        const newUser = new userModel(userData)
        //to save at DB
        const user = await newUser.save()
        //after completing the login process user get a token
        //here we creating token like jwt.sign()
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET)

        res.json({ success: true, token, user:{name: user.name} })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}



// API to login user
const loginUser = async (req, res) => {

    try {
        const { email, password } = req.body;
        //find the user based on email_id for login
        const user = await userModel.findOne({ email })

        if (!user) {
            return res.json({ success: false, message: "User does not exist" })
        }


        //agr user find hein to uska pass compare kiya jayenga
        const isMatch = await bcrypt.compare(password, user.password)

        //or pass b sahi hein to hum use token provide krenge (jwt.sign)
        if (isMatch) {
            //token change ho skta hein lekin sath me humne user_if b pass ki hein
            //we identify them by the user ID inside the token (id field).
            const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET)
            res.json({ success: true, token })
        }
        else {
            res.json({ success: false, message: "Invalid credentials" })
        }
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}


//API for userCredits
const userCredits = async (req, res) => {
    try {
        const {userId} = req.body

        const user = await userModel.findById(userId)
        res.json({success: true, credits: user.creditBalance, user:{name: user.name}})
        
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}


const razorpayInstance = new razorpay ({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret:process.env.RAZORPAY_KEY_SECRET
}) ;


const paymentRazorpay = async (req, res) => {
    try {

        const { userId, planId } = req.body
        const userData = await userModel.findById(userId)

        if (!userData || !planId) {
            return res.json({ success: false, message: 'Missing Details' })
        }

        // creating options for razorpay payment
        let credits, plan, amount, date

        switch (planId) {
            case 'Basic':
                plan = 'Basic'
                credits = 25
                amount = 10
                break;
            case 'Advanced':
                plan = 'Advanced'
                credits = 70
                amount = 30
                break;
            case 'Premier':
                plan = 'Premier'
                credits = 150
                amount = 50
                break;
        
            default:
                return res.json({success: false, message: 'plan not found'});
        }

        date = Date.now();

        const transactionData ={
            userId, plan, amount, credits, date
        }

        const newTransaction = await transactionModel.create(transactionData)

        const options = {
            amount:amount * 100,
            currency: process.env.CURRENCY,
            receipt: newTransaction._id,
        }

        razorpayInstance.orders.create(options, (error, order)=>{
            if (error) {
                console.log(error);
                return res.json({success:false, message:error})
            }
            res.json({success: true, order});
        })


    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to verify payment of razorpay
const verifyRazorpay = async (req, res) => {
    try {
        const { razorpay_order_id } = req.body
        const orderInfo = await razorpayInstance.orders.fetch(razorpay_order_id)

        if (orderInfo.status === 'paid') {
            const transactionData = await transactionModel.findById(orderInfo.receipt)
            if (transactionData.payment) {
                return res.json({success: false, message: 'Payment Failed'})
            }

            const userData = await userModel.findById(transactionData.userId)

            const creditBalance = userData.creditBalance + transactionData.credits
            await userModel.findByIdAndUpdate(userData._id, {creditBalance})
            await transactionModel.findByIdAndUpdate(transactionData._id, {payment:true})
            res.json({ success: true, message: "Credits Added" })
        }
        else {
            res.json({ success: false, message: 'Payment Failed' })
        }
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

export {registerUser,loginUser, userCredits, paymentRazorpay, verifyRazorpay}