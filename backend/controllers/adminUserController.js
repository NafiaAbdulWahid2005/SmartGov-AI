
const User = require('../models/User');

// Get all registered citizen accounts
const getAllUsers = async (req, res) => {
  try {
    const { search } = req.query;

    const filter = {
      role: 'citizen'
    };

    // Validate search input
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
            fullName: {
              $regex: escapedSearch,
              $options: 'i'
            }
          },
          {
            email: {
              $regex: escapedSearch,
              $options: 'i'
            }
          },
          {
            mobile: {
              $regex: escapedSearch,
              $options: 'i'
            }
          }
        ];
      }
    }

    const users = await User.find(filter)
      .select('fullName email mobile role createdAt')
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    return res.status(200).json({
      success: true,
      count: users.length,
      users
    });

  } catch (error) {
    console.error(
      'Admin Fetch Users Error:',
      error.message
    );

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve registered users.'
    });
  }
};

module.exports = {
  getAllUsers
};
