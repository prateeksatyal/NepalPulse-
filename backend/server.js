require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');

const authRoutes = require('./src/routes/authRoutes');
const requestRoutes = require('./src/routes/requestRoutes');
const { notFoundHandler, errorHandler } = require('./src/middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static assets and pages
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

// Default home route
app.get('/', (req, res) => {
  res.redirect('/home/index.html');
});

app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`NepalPulse server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
