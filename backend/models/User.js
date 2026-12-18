
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100
    },

    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Enter a valid email address'
      ]
    },

    mobile: {
      type: String,
      required: [true, 'Mobile number is required'],
      unique: true,
      trim: true,
      match: [
        /^[0-9]{10}$/,
        'Enter a valid 10-digit mobile number'
      ]
    },

    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 8,
      maxlength: 128
    },

    role: {
      type: String,
      enum: ['citizen', 'admin'],
      default: 'citizen'
    },

    passwordResetToken: {
      type: String,
      default: undefined,
      select: false
    },

    passwordResetExpires: {
      type: Date,
      default: undefined,
      select: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('User', userSchema);
