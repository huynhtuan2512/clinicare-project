const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');
const appointmentController = require('../controllers/appointmentController');

router.get('/summary', statsController.getSummaryStats);
router.get('/growth', statsController.getGrowthChart);
router.get('/activities', statsController.getRecentActivities);
router.get('/today-doctors', statsController.getTodayDoctors);
router.get('/upcoming-bookings', appointmentController.getAdminBookings); // Dùng lại Module G

module.exports = router;