const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateToken, requireAdmin, requirePatient } = require('../middleware/auth');

/* =========================================================
    AUTHENTICATION ROUTES
   ========================================================= */

// Đăng ký (Patient)
router.post('/register', authController.register);

// Đăng nhập (Patient/Admin)
router.post('/login', authController.login);

// Kiểm tra tồn tại email/phone
router.get('/check-exists', authController.checkExists);

/* =========================================================
    PROTECTED ROUTES (CẦN JWT TOKEN)
   ========================================================= */

// Lấy thông tin user hiện tại
router.get('/me', authenticateToken, authController.getCurrentUser);

// Cập nhật profile (Patient/Admin)
router.put('/profile', authenticateToken, authController.updateProfile);

module.exports = router;