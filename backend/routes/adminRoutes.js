
const express = require('express');
const router = express.Router();

const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

const {
  getAllApplications,
  updateApplication,
  getApplicationStatistics
} = require('../controllers/adminApplicationController');

const {
  getAllUsers
} = require('../controllers/adminUserController');

// Protect every administrator route
router.use(protect);
router.use(adminOnly);

// Application management
router.get('/applications', getAllApplications);
router.put('/applications/:id', updateApplication);

// Dashboard statistics
router.get('/statistics', getApplicationStatistics);

// Citizen user management
router.get('/users', getAllUsers);

module.exports = router;
