import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import { Message } from './models/Message.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: process.env.CORS_ORIGIN || "http://localhost:5173" } // Default Vite port
});

app.use(express.json());

io.on('connection', async (socket) => {
  console.log(`⚡ User connected: ${socket.id}`);

  // 1. Fetch historical messages and send ONLY to the user who just connected
  try {
    const history = await Message.find();
    socket.emit('chatHistory', history);
  } catch (error) {
    console.error('❌ Failed to load chat history:', error.message);
  }

  // 2. Your existing message handler
  socket.on('sendMessage', async (data) => {
    try {
      const newMessage = await Message.create({
        sender: data.sender,
        text: data.text
      });
      socket.broadcast.emit('receiveMessage', newMessage);
    } catch (error) {
      console.error('❌ File Write Failure:', error.message);
      socket.emit('error', { message: 'Could not write message to disk.' });
    }
  });

  socket.on('disconnect', () => {
    console.log(`❌ User disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => console.log(`🚀 File-backed WebSocket server running on port ${PORT}`));