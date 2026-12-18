
const jwt = require('jsonwebtoken');
const Session = require('../models/Session');

const protect = async (req, res, next) => {
  let token;

  // Read token from Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Please log in.'
    });
  }

  try {
    // Verify JWT signature and expiration
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Require a valid user ID and session ID
    if (!decoded.id || !decoded.sessionId) {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication session.'
      });
    }

    // Verify that this exact session is active in MongoDB
    const session = await Session.findOne({
      sessionId: decoded.sessionId,
      user: decoded.id,
      revokedAt: null,
      expiresAt: { $gt: new Date() }
    }).populate('user', 'role');

    if (!session || !session.user) {
      return res.status(401).json({
        success: false,
        message: 'Your login session has expired or been revoked. Please log in again.'
      });
    }

    // Use the current role stored in MongoDB
    req.user = {
      id: session.user._id.toString(),
      role: session.user.role,
      sessionId: session.sessionId
    };

    next();

  } catch (error) {
    if (
      error.name === 'JsonWebTokenError' ||
      error.name === 'TokenExpiredError' ||
      error.name === 'NotBeforeError'
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired authentication token.'
      });
    }

    console.error('Authentication Middleware Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to verify your login session. Please try again.'
    });
  }
};

module.exports = { protect };
