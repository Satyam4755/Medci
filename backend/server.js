import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import consultationRoutes from './routes/consultationRoutes.js';
import doctorRoutes from './routes/doctorRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import { initCronJobs } from './cronJobs.js';

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

// Initialize scheduled tasks
initCronJobs();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

import accountRoutes from './routes/accountRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import prescriptionRoutes from './routes/prescriptionRoutes.js';
app.get("/server-ip", async (req, res) => {
  const response = await fetch("https://api.ipify.org?format=json");
  const data = await response.json();
  res.json(data);
});
// Middleware
const allowedOrigins = [
  'http://localhost:5173',
  'https://medcii.onrender.com',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json());

// Routes
app.use((req, res, next) => {
  console.log('Incoming request:', req.method, req.originalUrl);
  next();
});
app.use('/api/auth', authRoutes);
app.use('/api/consultations', consultationRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/doctor', doctorRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/account', accountRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/prescriptions', prescriptionRoutes);

// Socket.IO Logic
const onlineDoctors = new Map(); // doctorId -> socketId
app.set('io', io);
app.set('onlineDoctors', onlineDoctors);

io.on('connection', (socket) => {
  const { userId, role } = socket.handshake.query;
  console.log('A user connected:', socket.id, 'Role:', role);

  if (role === 'Doctor' && userId) {
    onlineDoctors.set(userId, socket.id);
  }

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    if (role === 'Doctor' && userId) {
      onlineDoctors.delete(userId);
    }
  });
});

const PORT = process.env.PORT || 5006;

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
