
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const geminiRoutes = require('./routes/geminiRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Trust the hosting platform's proxy in production.
// Confirm the proxy hop configuration with the hosting provider.
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// Security headers
app.use(helmet());

// Allowed frontend origins
const allowedOrigins = [
  'http://localhost:5173',
  ...(process.env.FRONTEND_URL || '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean)
];

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      const error = new Error('Origin not allowed by CORS');
      error.status = 403;

      return callback(error);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Request body limit
app.use(express.json({ limit: '1mb' }));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/gemini', geminiRoutes);
app.use('/api/admin', adminRoutes);

// Backend health check
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'SmartGov AI Backend is running successfully!'
  });
});

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'The requested API endpoint was not found.'
  });
});

// Centralized error handler
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON request body.'
    });
  }

  if (error.type === 'entity.too.large' || error.status === 413) {
    return res.status(413).json({
      success: false,
      message: 'Request body is too large.'
    });
  }

  if (error.status === 403) {
    return res.status(403).json({
      success: false,
      message: 'Request origin is not allowed.'
    });
  }

  console.error('Server Error:', error.message);

  return res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred.'
  });
});

// Server port
const PORT = process.env.PORT || 5000;

// Start server
const startServer = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing from backend .env');
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is missing from backend .env');
    }

    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is missing from backend .env');
    }

    await connectDB();

    app.listen(PORT, () => {
      console.log(`SmartGov AI Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

startServer();
// Watch mode restart test