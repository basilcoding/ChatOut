import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';

// Middleware to protect routes
// next is used to call the next middle/controller after this middleware function is done
export const protectRoute = async (req, res, next) => {
    try {
        const token = req.cookies.jwt; // .jwt is used to extract the token becuase the token was first sent in the name of 'jwt' to the user
        if (!token) {
            return res.status(401).json({ message: 'Unauthorized - No Token Provided!' })
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (!decoded) {
            return res.status(401).json({ message: 'Unauthorized - No Token Provided!' });
        }
        // decoded.userId is the ID of the user from the token
        const user = await User.findById(decoded.userId).select('-password'); // exclude the password field

        if (!user) {
            return res.status(404).json({ message: 'User Not Found!' })
        }

        req.user = user;

        next();
        
    } catch (error) {
        console.log('Error in protectRoute middleware (auth.middle.js):', error.message);
    }
}