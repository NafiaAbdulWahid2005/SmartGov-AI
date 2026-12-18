
const mongoose = require('mongoose');
const Application = require('../models/Application');

const ALLOWED_STATUSES = [
  'Submitted',
  'Under Review',
  'Approved',
  'Rejected'
];

// 1. Get all citizen applications
const getAllApplications = async (req, res) => {
  try {
    const { status, search } = req.query;

    const filter = {};

    // Validate status filter
    if (status !== undefined) {
      if (
        typeof status !== 'string' ||
        !ALLOWED_STATUSES.includes(status)
      ) {
        return res.status(400).json({
          success: false,
          message: 'Invalid application status filter.'
        });
      }

      filter.status = status;
    }

    // Validate and sanitize search input
    if (search !== undefined) {
      if (typeof search !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Invalid search value.'
        });
      }

      const searchTerm = search.trim();

      if (searchTerm.length > 100) {
        return res.status(400).json({
          success: false,
          message: 'Search text cannot exceed 100 characters.'
        });
      }

      if (searchTerm) {
        const escapedSearch = searchTerm.replace(
          /[.*+?^${}()|[\]\\]/g,
          '\\$&'
        );

        filter.$or = [
          {
            applicationNumber: {
              $regex: escapedSearch,
              $options: 'i'
            }
          },
          {
            applicantName: {
              $regex: escapedSearch,
              $options: 'i'
            }
          },
          {
            serviceName: {
              $regex: escapedSearch,
              $options: 'i'
            }
          },
          {
            email: {
              $regex: escapedSearch,
              $options: 'i'
            }
          }
        ];
      }
    }

    const applications = await Application.find(filter)
      .populate('user', 'fullName email')
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });

  } catch (error) {
    console.error(
      'Admin Fetch Applications Error:',
      error.message
    );

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve applications.'
    });
  }
};


// 2. Update application status and administrative remarks
const updateApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body;

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid update request.'
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application ID.'
      });
    }

    const { status, remarks } = body;

    if (
      typeof status !== 'string' ||
      !ALLOWED_STATUSES.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid application status.'
      });
    }

    if (
      remarks !== undefined &&
      (
        typeof remarks !== 'string' ||
        remarks.trim().length > 1000
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Remarks must be text and cannot exceed 1000 characters.'
      });
    }

    // Only these two fields can be updated by this controller.
    const update = { status };

    if (remarks !== undefined) {
      update.remarks = remarks.trim();
    }

    const application = await Application.findByIdAndUpdate(
      id,
      { $set: update },
      {
        returnDocument: 'after',
        runValidators: true
      }
    ).populate('user', 'fullName email');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Application updated successfully.',
      application
    });

  } catch (error) {
    console.error(
      'Admin Update Application Error:',
      error.message
    );

    return res.status(500).json({
      success: false,
      message: 'Unable to update application.'
    });
  }
};


// 3. Get application statistics
const getApplicationStatistics = async (req, res) => {
  try {
    const [
      total,
      submitted,
      underReview,
      approved,
      rejected
    ] = await Promise.all([
      Application.countDocuments(),
      Application.countDocuments({ status: 'Submitted' }),
      Application.countDocuments({ status: 'Under Review' }),
      Application.countDocuments({ status: 'Approved' }),
      Application.countDocuments({ status: 'Rejected' })
    ]);

    return res.status(200).json({
      success: true,
      statistics: {
        total,
        submitted,
        underReview,
        approved,
        rejected
      }
    });

  } catch (error) {
    console.error(
      'Admin Statistics Error:',
      error.message
    );

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve application statistics.'
    });
  }
};


module.exports = {
  getAllApplications,
  updateApplication,
  getApplicationStatistics
};
