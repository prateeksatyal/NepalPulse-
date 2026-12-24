import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import authRoutes from './src/routes/authRoutes.js';
import requestRoutes from './src/routes/requestRoutes.js';
import donationRoutes from './src/routes/donationRoutes.js';
import adminRoutes from './src/routes/adminRoutes.js';
import { notFoundHandler, errorHandler } from './src/middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8000;

const allowedOrigins = (
  process.env.CORS_ORIGINS ||
  'http://localhost:5173,http://127.0.0.1:5173,http://localhost:8000,http://127.0.0.1:8000'
)
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    const err = new Error('Origin not allowed by CORS');
    err.statusCode = 403;
    return callback(err);
  },
  credentials: true
}));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static assets and legacy HTML pages (preserved during staged migration)
app.use('/public', express.static(path.join(__dirname, '..', 'frontend', 'public')));
app.use('/views', express.static(path.join(__dirname, '..', 'frontend', 'src', 'pages')));
app.use(express.static(path.join(__dirname, '..', 'frontend', 'src', 'pages')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'NepalPulse API', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/admin', adminRoutes);

// Default home route
app.get('/', (req, res) => {
  res.redirect('/home/index.html');
});

app.use(notFoundHandler);
app.use(errorHandler);

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  app.listen(PORT, () => {
    console.log(`NepalPulse API server running on http://localhost:${PORT}`);
  });
}

export default app;
