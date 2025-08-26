import jwt from 'jsonwebtoken'

// user authentication middleware
//basically this is one kind of middleware with three arguments (req, res, next)
const authUser = async (req, res, next) => {

    //here we defining token
    const { token } = req.headers

    if (!token) {
        return res.json({ success: false, message: 'Not Authorized! Login Again' })
    }

    try {
        const token_decode = jwt.verify(token, process.env.JWT_SECRET)

        if (token_decode.id) {
            req.body.userId = token_decode.id;
        }else{
            return res.json({ success: false, message: 'Not Authorize! Login Again' }) 
        }

        next();
        
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

//here we exporting the authUser .... 
export default authUser;