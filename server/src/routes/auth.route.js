import express from "express";
import { login, logout, signup, updateProfile, checkAuth } from "../controllers/auth.controller.js"
import { protectRoute } from "../middleware/auth.middleware.js";
import multer from "multer";
const upload = multer({ dest: "uploads/" });

const router = express.Router();

router.post('/signup', signup)

router.post('/login', login)

router.post('/logout', logout)

// to update the database, the user must be authenticated using protectRoute
router.put('/update-profile', protectRoute, upload.single("profilePic"), updateProfile);

router.get('/check', protectRoute, checkAuth);

export default router;