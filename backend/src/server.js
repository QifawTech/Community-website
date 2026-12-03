const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const compression = require('compression');
require('dotenv').config();

// ✅ Routes Import
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const userRoutes = require('./routes/userRoutes');
const chatRoutes = require('./routes/chatRoutes');

const app = express();
app.set('trust proxy', 1);
const server = http.createServer(app);

const envOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    ...envOrigins,
  ])
);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
  pingTimeout: 30000,
  pingInterval: 25000,
});

// 🌟 Admin / other routes-la socket access panna
app.set('socketio', io);

// 🌟 Gzip/Brotli compression for fast API responses
app.use(compression());

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// Reasonable payload limit (prevents main-thread JSON parsing lag)
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// 🌟 Static folder with browser caching for uploaded images
app.use(
  '/uploads',
  express.static(path.join(__dirname, '../uploads'), {
    maxAge: '7d',
    etag: true,
  })
);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api/chat', chatRoutes);

// 🌟 Socket.io Real-time Logic (Multi-tab safe + zero unnecessary broadcasts)
const onlineUsers = new Map(); // userId (string) -> Set of socketIds

const emitOnlineUsers = () => {
  io.emit('getOnlineUsers', Array.from(onlineUsers.keys()));
};

io.on('connection', (socket) => {
  socket.on('addUser', (userId) => {
    if (!userId) return;
    const key = String(userId);
    socket.userId = key;
    socket.join(`user_${key}`);

    if (!onlineUsers.has(key)) {
      onlineUsers.set(key, new Set());
    }
    onlineUsers.get(key).add(socket.id);
    emitOnlineUsers();
  });

  socket.on('sendMessage', (data) => {
    if (!data?.receiverId) return;
    io.to(`user_${String(data.receiverId)}`).emit('getMessage', data);
  });

  socket.on('typing', ({ senderId, receiverId }) => {
    if (!receiverId) return;
    io.to(`user_${String(receiverId)}`).emit('userTyping', senderId);
  });

  socket.on('stopTyping', ({ senderId, receiverId }) => {
    if (!receiverId) return;
    io.to(`user_${String(receiverId)}`).emit('userStopTyping', senderId);
  });

  socket.on('disconnect', () => {
    const key = socket.userId;
    if (!key || !onlineUsers.has(key)) return;

    const userSockets = onlineUsers.get(key);
    userSockets.delete(socket.id);

    if (userSockets.size === 0) {
      onlineUsers.delete(key);
      emitOnlineUsers();
    }
  });
});

app.get('/', (req, res) => {
  res.send('Community Backend API is running securely! 🚀');
});

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});