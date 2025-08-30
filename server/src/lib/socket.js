import { Server } from 'socket.io';

let io;
const userSocketMap = {}; // {userId: socketId} (userId from database and socket.id from socket)

export function initSocket(server) {

    io = new Server(server, {
        cors: {
            origin: ["http://localhost:5173"],
            credentials: true
        }
    });

    io.on("connection", (socket) => {
        console.log("User connected:", socket.id);

        // socket.on("join", (userId) => {
        //     socket.join(userId);
        //     console.log(`User ${userId} joined their room`);
        // });

        const userId = socket.handshake.query.userId;
        if (userId) {
            userSocketMap[userId] = socket.id;
        }

        io.emit('getOnlineUsers', Object.keys(userSocketMap));

        socket.on('disconnect', () => {
            console.log('User disconnected', socket.id);
            delete userSocketMap[userId];
            io.emit('getOnlineUsers', Object.keys(userSocketMap));
        })
    });
}

export const ioInstance = () => {
    return io;
};

export function getReceiverSocketId(receiverId) {
    return userSocketMap[receiverId];
}