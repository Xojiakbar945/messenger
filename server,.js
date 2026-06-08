import express from 'express';
import fileupload from 'express-fileupload';
import cors from 'cors';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import mongoose from 'mongoose';


dotenv.config();

import http, { createServer } from 'http';
import path from 'path';

// routers
import authRouter from './src/router/authRouter.js';
import userRouter from './src/router/userRouter.js';
import chatRouter from './src/router/chatRouter.js';
import messageRouter from './src/router/messageRouter.js';

const app = express();
const PORT = process.env.PORT || 4001;

const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: '*',
        // methods: ['GET', 'POST']
    }
});

// to save files for public access

app.use(express.static(path.join('src', 'public')));

// middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(fileupload());
app.use(cors());

// routes usege
app.use('/api', authRouter);
app.use('/api', userRouter);
app.use('/api', chatRouter);
app.use('/api', messageRouter);


// socket codes
let activeUsers = []

io.on('connection', (socket) => {
    socket.on('new-user-add', (userId) => {
        if (!activeUsers.some(user => user.userId === userId)) {
            activeUsers.push({ userId, socketId: socket.id })
        }
        io.emit('get-users', activeUsers)
        
    })
    socket.on('disconnect', () => {
        activeUsers = activeUsers.filter(user => user.socketId !== socket.id)
        io.emit('get-users', activeUsers)
    })

    socket.on('send-message', (data) => {
        const { receiverId } = data;
        const user = activeUsers.find(user => user.userId === receiverId);
        if (user) {
            io.to(user.socketId).emit('answer-message', data)
        }
    })

    socket.on('deleted-message', (data) => {
        const { receiverId } = data;
        const user = activeUsers.find(user => user.userId === receiverId);
        if (user) {
            io.to(user.socketId).emit('delete-message', data)
        }
    })

})


const MONGO_URL = process.env.MONGO_URL;

mongoose.connect(MONGO_URL).then(() => {

    httpServer.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
}).catch((err) => {
    console.log(err);
});