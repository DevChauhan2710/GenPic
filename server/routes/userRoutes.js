import express from 'express'
import { loginUser, paymentRazorpay, registerUser, userCredits, verifyRazorpay } from '../controllers/userController.js';
import authUser from '../middlewares/auth.js';

//express.Router() is a built-in function in Express that lets you create a mini-router (sub-application) to handle a specific group of routes separately.
const userRouter = express.Router();

userRouter.post('/register', registerUser)
userRouter.post('/login', loginUser)
//here we also pass the middleware for authUser!
userRouter.get('/credits',authUser, userCredits)
userRouter.post('/pay-razor',authUser, paymentRazorpay)
userRouter.post('/verify-razor',verifyRazorpay)

export default userRouter