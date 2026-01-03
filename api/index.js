require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('../src/config/database');
const routes = require('../src/routes');
const errorHandler = require('../src/presentation/middleware/errorHandler');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// API Routes
app.use('/api', routes);

// Error Handler
app.use(errorHandler);

module.exports = app;
