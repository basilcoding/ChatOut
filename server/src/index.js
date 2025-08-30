import express from 'express';
import dotenv from 'dotenv'
import cors from 'cors';
import http from 'http';
import cookieParser from 'cookie-parser';
import { initSocket } from './lib/socket.js';

import path from 'path';

import { connectDB } from './lib/db.js'

import authRoutes from './routes/auth.route.js';
import messageRoutes from './routes/message.route.js';

dotenv.config();

const __dirname = path.resolve();

const app = express();
const server = http.createServer(app);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true, // allow cookie headers to be sent with the req object
}));
app.use(cookieParser()); // parse the cookie header from incoming requests(cookie-parser essentially looks at the Cookie header) and make them accessible under req.cookies

// initialize socket.io
initSocket(server); // pass http server

app.use('/api/auth', authRoutes);
app.use('/api/messages', messageRoutes);


if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../client/dist')));
    app.use((req, res) => {
        res.sendFile(path.join(__dirname, '../client/dist', 'index.html'));
    })
}


const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    connectDB();
    console.log(`Listening on port ${PORT}`)
})