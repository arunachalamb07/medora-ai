import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import { connectDB, getDbStatus } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import doctorHospitalRoutes from './routes/doctorHospitalRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import clinicalRoutes from './routes/clinicalRoutes.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const app = express();
const server = http.createServer(app);

const allowedOrigin = process.env.CLIENT_URL || '*';
const io = new Server(server, {
  cors: {
    origin: allowedOrigin,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
  },
});

app.set('io', io);

// Security middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: allowedOrigin, credentials: true }));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 400,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

// Serve uploaded medical documents
app.use('/uploads', express.static(uploadsDir));

// Health check & runtime mode info
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'MEDORA AI Backend',
    database: getDbStatus(),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    defaultMode: process.env.DEFAULT_APP_MODE || 'demo',
    timestamp: new Date().toISOString(),
  });
});
app.get('/', (req, res) => {
  res.send('MEDORA backend running');
});

// Mount REST API routes
app.use('/api/auth', authRoutes);
app.use('/api/directory', doctorHospitalRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/clinical', clinicalRoutes);

// Socket.IO real-time channels
io.on('connection', (socket) => {
  socket.on('join_role', (role) => {
    if (role) socket.join(`role:${role}`);
  });

  socket.on('ambulance_telemetry', (payload) => {
    io.emit('sos_status_update', payload);
  });
});

// Global error fallback
app.use((err, _req, res, _next) => {
  console.error('[MEDORA Server Error]', err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`[MEDORA AI] Backend listening on http://localhost:${PORT}`);
  });
});
