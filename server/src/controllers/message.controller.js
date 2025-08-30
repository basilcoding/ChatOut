import Message from '../models/message.model.js';
import User from '../models/user.model.js';
import cloudinary from '../lib/cloudinary.js';
import fs from 'fs';
import { getReceiverSocketId, ioInstance } from '../lib/socket.js';

export const getUsersForSidebar = async (req, res) => {
    try {
        const loggedInUserId = req.user._id; // req.user is added in the protectRoute middleware
        const filteredUsers = await User.find({ _id: { $ne: loggedInUserId } }).select('-password');

        res.status(200).json(filteredUsers);
    } catch (error) {
        console.log('Error in getUsersForSidebar: ', error.message);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

export const getMessages = async (req, res) => {
    try {
        const { id: userToChatId } = req.params; // id of the person who recieved the message
        const myId = req.user._id; // id of the person who send the message
        const messages = await Message.find({ // remember messages is a collection in the db
            $or: [ // The condition is $or: [ conditionA, conditionB ] which means: Find all documents where either condition A or condition B is true. 
                { senderId: myId, receiverId: userToChatId }, // messages I sent
                { senderId: userToChatId, receiverId: myId } // messages they sent
            ]
        }).sort({ createdAt: 1 }); //This ensures messages are always returned in chronological order, no matter what happens in the database.

        res.status(200).json(messages);
    } catch (error) {
        console.log('Error in getMessages controller: ', error.message);
        res.status(500).json({ message: 'Internal Server Error!' });
    }
}

export const sendMessage = async (req, res) => {
    try {
        const { text } = req.body;
        const { id: receiverId } = req.params; // id of the user to whom I want to send the message
        const senderId = req.user._id; // req.user is added in the protectRoute middleware

        // // enabling lightning fast sending
        // const tempMessage ={
        //     tempId: Date.now(),
        //     senderId,
        //     receiverId,
        //     text,
        //     imagePreview: req.body.base64Url,
        //     pending: true
        // };

        // // 🔥 Emit instantly so both sender & receiver see it right away
        // const tempreceiverSocketId = getReceiverSocketId(receiverId);
        // if (tempreceiverSocketId) {
        //     ioInstance().to(tempreceiverSocketId).emit("newMessage", tempMessage);
        // }




        let imageUrl;
        if (req.file) { // if there is an image
            // req.file.path is provided by multer.diskStorage
            const uploadResponse = await cloudinary.uploader.upload(req.file.path, { folder: 'chatOut-chat-images', });
            imageUrl = uploadResponse.secure_url;
            console.log(req.file.path);
            // fs.unlink(req.file.path, (err) => {
            //     if (err) console.error('Failed to delete file:', err);
            // });


        }

        const newMessage = new Message({
            senderId,
            receiverId,
            text,
            image: imageUrl
        })

        await newMessage.save();

        const receiverSocketId = getReceiverSocketId(receiverId);
        if (receiverSocketId) {
            ioInstance().to(receiverSocketId).emit('newMessage', newMessage);
        }

        res.status(201).json(newMessage);
    } catch (error) {
        console.log('Error in sendMessage controller: ', error.message);
        res.status(500).json({ message: 'Internal Server Error' })
    } finally {
        if (req.file) {
            fs.unlink(req.file.path, (err) => {
                if (err) console.error("❌ Failed to delete:", err);
                else console.log("✅ Deleted temp file:", req.file.path);
            });
        }
    }

}