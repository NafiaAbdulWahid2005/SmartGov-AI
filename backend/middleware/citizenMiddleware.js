
const citizenOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please log in.'
    });
  }

  if (req.user.role !== 'citizen') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Citizen account required.'
    });
  }

  next();
};

module.exports = { citizenOnly };
