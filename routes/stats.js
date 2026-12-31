const express = require('express');
const router = express.Router();
const catchAsync = require('../utils/catchAsync');
const { isLoggedIn,isAdmin } = require('../middleware');
const stats = require('../controllers/stats');

// only logged-in users can see the dashboard
router.get('/', isLoggedIn,isAdmin, catchAsync(stats.showDashboard));

module.exports = router;