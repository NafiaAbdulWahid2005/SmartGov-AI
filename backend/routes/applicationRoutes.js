
const express = require('express');
const router = express.Router();

const {
  submitApplication,
  getMyApplications
} = require('../controllers/applicationController');

const { protect } = require('../middleware/authMiddleware');
const { citizenOnly } = require('../middleware/citizenMiddleware');

// All citizen application routes require authentication and citizen role
router.use(protect);
router.use(citizenOnly);

router.post('/', submitApplication);
router.get('/my-applications', getMyApplications);

module.exports = router;
