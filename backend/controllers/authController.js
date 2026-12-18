
const User = require('../models/User');
const Session = require('../models/Session');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');

const SESSION_DURATION = 24 * 60 * 60 * 1000;

const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const isValidMobile = (mobile) =>
  /^[0-9]{10}$/.test(mobile);

// Citizen Registration
const registerUser = async (req, res) => {
  try {
    const { fullName, email, mobile, password } = req.body;

    if (
      typeof fullName !== 'string' ||
      typeof email !== 'string' ||
      typeof mobile !== 'string' ||
      typeof password !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid registration details.'
      });
    }

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanMobile = mobile.trim();

    if (
      cleanName.length < 2 ||
      cleanName.length > 100 ||
      !isValidEmail(cleanEmail) ||
      cleanEmail.length > 254 ||
      !isValidMobile(cleanMobile) ||
      password.length < 8 ||
      password.length > 128
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please check your name, email, mobile number and password requirements.'
      });
    }

    const existingUser = await User.findOne({
      $or: [
        { email: cleanEmail },
        { mobile: cleanMobile }
      ]
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email or mobile number already exists.'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      fullName: cleanName,
      email: cleanEmail,
      mobile: cleanMobile,
      password: hashedPassword,
      role: 'citizen'
    });

    return res.status(201).json({
      success: true,
      message: 'Citizen account created successfully!',
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        mobile: user.mobile,
        role: user.role
      }
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email or mobile number already exists.'
      });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid registration details.'
      });
    }

    console.error('Registration Error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again.'
    });
  }
};

// Login and create an independent database session
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: cleanEmail
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not configured.');
    }

    const sessionId = crypto.randomUUID();

    const expiresAt = new Date(
      Date.now() + SESSION_DURATION
    );

    const session = await Session.create({
      user: user._id,
      sessionId,
      expiresAt
    });

    try {
      const token = jwt.sign(
        {
          id: user._id.toString(),
          role: user.role,
          sessionId
        },
        process.env.JWT_SECRET,
        {
          expiresIn: '1d'
        }
      );

      return res.status(200).json({
        success: true,
        message: 'Login successful!',
        token,
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          mobile: user.mobile,
          role: user.role
        }
      });

    } catch (tokenError) {
      await Session.deleteOne({ _id: session._id });
      throw tokenError;
    }

  } catch (error) {
    console.error('Login Error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Login failed. Please try again.'
    });
  }
};

// Request a password-reset email
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (
      typeof email !== 'string' ||
      !isValidEmail(email.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const genericMessage =
      'If an eligible account exists, password-reset instructions will be sent to its email address.';

    const user = await User.findOne({
      email: cleanEmail
    });

    // Resend testing accounts can only send to their own verified
    // account email until a sending domain is verified.
    const testEmail = process.env.RESEND_TEST_EMAIL?.trim().toLowerCase();

    if (
      !user ||
      !testEmail ||
      cleanEmail !== testEmail
    ) {
      return res.status(200).json({
        success: true,
        message: genericMessage
      });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');

    const hashedToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    user.passwordResetToken = hashedToken;
    user.passwordResetExpires = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await user.save();

    const frontendUrl = (
      process.env.CLIENT_URL || 'http://localhost:5173'
    ).replace(/\/+$/, '');

    const resetLink =
      `${frontendUrl}/reset-password?token=${resetToken}`;

    try {
      await sendEmail({
        to: user.email,
        subject: 'Reset Your SmartGov AI Password',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; color: #333;">
            <h2 style="color: #7045a5;">SmartGov AI Password Reset</h2>

            <p>Hello ${user.fullName},</p>

            <p>
              We received a request to reset your SmartGov AI account password.
            </p>

            <p>
              Click the button below to choose a new password.
            </p>

            <p style="margin: 30px 0;">
              <a
                href="${resetLink}"
                style="background: #7045a5; color: white; padding: 12px 22px; text-decoration: none; border-radius: 6px;"
              >
                Reset Password
              </a>
            </p>

            <p>This link expires in 15 minutes and can only be used once.</p>

            <p>If you did not request this reset, you can ignore this email.</p>

            <p>SmartGov AI Team</p>
          </div>
        `
      });

    } catch (emailError) {
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save();

      throw emailError;
    }

    return res.status(200).json({
      success: true,
      message: genericMessage
    });

  } catch (error) {
    console.error('Forgot Password Error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to process your request. Please try again later.'
    });
  }
};

// Reset password using a valid, unexpired token
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (
      typeof token !== 'string' ||
      !/^[a-f0-9]{64}$/i.test(token) ||
      typeof password !== 'string' ||
      password.length < 8 ||
      password.length > 128
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid reset request. Use a password between 8 and 128 characters.'
      });
    }

    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: new Date() }
    }).select('+passwordResetToken +passwordResetExpires');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'This password-reset link is invalid or has expired. Please request a new one.'
      });
    }

    user.password = await bcrypt.hash(password, 12);

    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;

    await user.save();

    // Invalidate all existing sessions after a password reset.
    await Session.updateMany(
      {
        user: user._id,
        revokedAt: null
      },
      {
        $set: { revokedAt: new Date() }
      }
    );

    return res.status(200).json({
      success: true,
      message: 'Password reset successfully. Please log in using your new password.'
    });

  } catch (error) {
    console.error('Reset Password Error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to reset your password. Please try again.'
    });
  }
};

// Get Logged-in User Profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.'
      });
    }

    return res.status(200).json({
      success: true,
      user
    });

  } catch (error) {
    console.error('Profile Error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve profile.'
    });
  }
};

// Update Logged-in User Profile
const updateProfile = async (req, res) => {
  try {
    const { fullName, mobile } = req.body;

    if (
      typeof fullName !== 'string' ||
      typeof mobile !== 'string'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Full name and mobile number are required.'
      });
    }

    const trimmedName = fullName.trim();
    const trimmedMobile = mobile.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Full name must contain between 2 and 100 characters.'
      });
    }

    if (!isValidMobile(trimmedMobile)) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid 10-digit mobile number.'
      });
    }

    const existingUser = await User.findOne({
      mobile: trimmedMobile,
      _id: { $ne: req.user.id }
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'This mobile number is already registered.'
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      {
        fullName: trimmedName,
        mobile: trimmedMobile
      },
      {
        returnDocument: 'after',
        runValidators: true
      }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully!',
      user: updatedUser
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'This mobile number is already registered.'
      });
    }

    console.error('Profile Update Error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to update profile. Please try again.'
    });
  }
};

// Logout and revoke only the current login session
const logoutUser = async (req, res) => {
  try {
    const result = await Session.updateOne(
      {
        sessionId: req.user.sessionId,
        user: req.user.id,
        revokedAt: null
      },
      {
        $set: { revokedAt: new Date() }
      }
    );

    if (result.matchedCount === 0) {
      return res.status(401).json({
        success: false,
        message: 'This session is no longer active.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully.'
    });

  } catch (error) {
    console.error('Logout Error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to log out. Please try again.'
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  forgotPassword,
  resetPassword,
  getProfile,
  updateProfile,
  logoutUser
};
