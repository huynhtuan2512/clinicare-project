const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctorController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

/* =========================================================
    PUBLIC ROUTES
   ========================================================= */

// Lấy danh sách bác sĩ theo khoa
router.get('/', doctorController.getDoctors);

// Chi tiết bác sĩ
router.get('/:id', doctorController.getDoctorById);

// Lấy khung giờ khám của bác sĩ
router.get('/:id/slots', doctorController.getDoctorSlots);

/* =========================================================
    ADMIN ROUTES
   ========================================================= */

// Tạo bác sĩ mới
router.post('/', authenticateToken, requireAdmin, doctorController.createDoctor);

// Cập nhật bác sĩ
router.put('/:id', authenticateToken, requireAdmin, doctorController.updateDoctor);

// Xóa bác sĩ
router.delete('/:id', authenticateToken, requireAdmin, doctorController.deleteDoctor);

module.exports = router;