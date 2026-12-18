
const express = require('express');
const router = express.Router();

const { rateLimit } = require('express-rate-limit');
const { chatWithGemini } = require('../controllers/geminiController');

// Limit repeated AI requests from the same IP address.
const geminiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'You have reached the AI assistant request limit. Please wait a minute before trying again.'
  }
});

// Public AI assistant with rate limiting.
router.post('/chat', geminiLimiter, chatWithGemini);

module.exports = router;
