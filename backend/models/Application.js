
const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    applicationNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 40
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    serviceName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },

    applicantName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100
    },

    mobile: {
      type: String,
      required: true,
      match: [/^[0-9]{10}$/, 'Enter a valid 10-digit mobile number']
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Enter a valid email address'
      ]
    },

    address: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 500
    },

    status: {
      type: String,
      enum: [
        'Submitted',
        'Under Review',
        'Approved',
        'Rejected'
      ],
      default: 'Submitted'
    },

    remarks: {
      type: String,
      default: '',
      maxlength: 1000
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Application', applicationSchema);
