const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { authenticateToken, requireAdmin, requirePatient } = require('../middleware/auth');

/* =========================================================
    PATIENT APIS
   ========================================================= */

// Nhập triệu chứng (có thể dùng cho chatbot)
router.post('/symptoms', authenticateToken, requirePatient, (req, res) => {
    // Logic lưu triệu chứng - có thể implement sau
    res.json({ message: "Triệu chứng đã được lưu" });
});

// Đặt lịch khám
router.post('/bookings', authenticateToken, requirePatient, appointmentController.createAppointment);

// Xem lịch khám cá nhân
router.get('/bookings/me', authenticateToken, requirePatient, appointmentController.getMyHistory);

// Lấy khung giờ có thể đặt
router.get('/available-slots', appointmentController.getAvailableSlots);

// Chi tiết lịch hẹn
router.get('/bookings/:id', authenticateToken, appointmentController.getBookingDetail);

// Hủy lịch hẹn
router.patch('/bookings/:id/cancel', authenticateToken, appointmentController.cancelBooking);

/* =========================================================
    ADMIN APIS
   ========================================================= */

// Quản lý danh sách lịch hẹn
router.get('/admin/bookings', authenticateToken, requireAdmin, appointmentController.getAdminBookings);

// Cập nhật trạng thái lịch hẹn
router.put('/admin/bookings/:id', authenticateToken, requireAdmin, appointmentController.updateBooking);

module.exports = router;