import User from '../models/user.model.js';
import bcrypt from 'bcryptjs'
import { generateToken } from '../lib/utils.js';
import cloudinary from '../lib/cloudinary.js';
import fs from "fs";


export const signup = async (req, res) => {
    const { fullName, email, password } = req.body;
    try {
        // hash password using bcrypt
        if (!fullName || !email || !password) {
            return res.status(400).json({ message: "All fields are required!" })
        }
        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" })
        }

        const user = await User.findOne({ email }) // check if a user aldready exits with the same email
        if (user) {
            return res.status(400).json({ message: "Email aldready exits" })
        }

        const salt = await bcrypt.genSalt(10); // generate salt to be combined with password
        const hashedPassword = await bcrypt.hash(password, salt); // hash the password with the salt

        const newUser = new User({
            fullName,
            email,
            password: hashedPassword
        })


        if (newUser) {
            // generate JWT token here
            generateToken(newUser._id, res); // generate token and set it in the cookie (function written in utils.js)
            await newUser.save();

            res.status(201).json({
                _id: newUser._id,
                fullName: newUser.fullName,
                email: newUser.email,
                profilePic: newUser.profilePic,
            });

        } else {// If user is not successfully created
            res.status(400).json({ message: 'Invalid user data' })
        }

    } catch (error) {
        console.log('Error in signup:', error.message);
        res.status(500).json({ message: 'Internal Server Error' })
    }
}

export const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ message: "Invalid Credentials!" })
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password)// pass in the password entered by the user and the hashed password which was stored in the database

        if (!isPasswordCorrect) {
            return res.status(400).json({ message: "Invalid Credentials!" });
        }

        generateToken(user._id, res);

        res.status(200).json({
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            profilePic: user.profilePic
        })
    } catch {
        console.log("Error in the login controller!", error.message);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

export const logout = (req, res) => {
    try {
        res.cookie('jwt', "", { maxAge: 0 });
        res.status(200).json({ message: 'Logged Out Successfully!' });

    } catch (error) {
        console.log('Error in the LogOut Controller', error.message);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

export const updateProfile = async (req, res) => {
    try {
        // const { profilePic } = req.body;
        const userId = req.user._id; // .user is added to the req object in the middle "auth.middleware.js" file

        // 1️⃣ Delete old image if exists
        const user = await User.findById(userId).select('-password');
        if (user.profilePicId) {
            await cloudinary.uploader.destroy(user.profilePicId);
        }

        if (!req.file) {
            return res.status(400).json({ message: "Profile pic is required!" })
        }

        // const uploadResponse = await cloudinary.uploader.upload(profilePic);
        const uploadResponse = await cloudinary.uploader.upload(req.file.path, { folder: 'chatout-profile-pics', });
        // const updatedUser = await User.findByIdAndUpdate(userId, { profilePic: uploadResponse.secure_url }, { new: true }) // {new: true} means return the updated user
        user.profilePic = uploadResponse.secure_url; // url to give the user
        user.profilePicId = uploadResponse.public_id; // cloudinary internal id that is used to delete the image if a user reuploads their profile pic
        user.save();
        fs.unlinkSync(req.file.path);
        // console.log(user)
        res.status(200).json(user);
    } catch (error) {
        console.log("Error in update profile!", error.message);
        res.status(500).json({ message: "Internal Server Error!" })
    }
}

export const checkAuth = (req, res) => {
    try {
        res.status(200).json(req.user) // req.user is added to the req object in the middle "auth.middleware.js" file
    } catch (error) {
        console.log("Error in check auth!", error.message);
        res.status(500).json({ message: "Internal Server Error!" })
    }
}