
const Application = require('../models/Application');

const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// Submit a new citizen application
const submitApplication = async (req, res) => {
  try {
    const {
      serviceName,
      applicantName,
      mobile,
      email,
      address
    } = req.body;

    // Ensure all fields are strings
    const fields = [
      serviceName,
      applicantName,
      mobile,
      email,
      address
    ];

    if (!fields.every(field => typeof field === 'string')) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields as valid text.'
      });
    }

    const cleanServiceName = serviceName.trim();
    const cleanApplicantName = applicantName.trim();
    const cleanMobile = mobile.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanAddress = address.trim();

    // Required field validation
    if (
      !cleanServiceName ||
      !cleanApplicantName ||
      !cleanMobile ||
      !cleanEmail ||
      !cleanAddress
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please complete all required fields.'
      });
    }

    // Length validation
    if (
      cleanServiceName.length > 120 ||
      cleanApplicantName.length < 2 ||
      cleanApplicantName.length > 100 ||
      cleanAddress.length < 5 ||
      cleanAddress.length > 500 ||
      cleanEmail.length > 254
    ) {
      return res.status(400).json({
        success: false,
        message: 'One or more fields exceed the permitted length.'
      });
    }

    // Mobile validation
    if (!/^[0-9]{10}$/.test(cleanMobile)) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid 10-digit mobile number.'
      });
    }

    // Email validation
    if (!isValidEmail(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid email address.'
      });
    }

    // Generate application reference
    const applicationNumber =
      `SGA-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const application = await Application.create({
      applicationNumber,
      user: req.user.id,
      serviceName: cleanServiceName,
      applicantName: cleanApplicantName,
      mobile: cleanMobile,
      email: cleanEmail,
      address: cleanAddress
    });

    return res.status(201).json({
      success: true,
      message: 'Application saved successfully.',
      application
    });

  } catch (error) {
    console.error('Application Submission Error:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Please check your application details.'
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Application reference conflict. Please try again.'
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to submit application. Please try again.'
    });
  }
};

// Get applications belonging to the logged-in citizen
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });

  } catch (error) {
    console.error('Fetch Applications Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve applications.'
    });
  }
};

module.exports = {
  submitApplication,
  getMyApplications
};
