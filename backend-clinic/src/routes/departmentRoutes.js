const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

/* =========================================================
    PUBLIC ROUTES
   ========================================================= */

// Lấy danh sách khoa + tìm kiếm
router.get('/', departmentController.getAllDepartments);

// Gợi ý khoa từ triệu chứng (chatbot)
router.post('/suggest', departmentController.suggestDepartments);

// Chi tiết khoa
router.get('/:id', departmentController.getDepartmentById);

/* =========================================================
    ADMIN ROUTES
   ========================================================= */

// Tạo khoa mới
router.post('/', authenticateToken, requireAdmin, departmentController.createDepartment);

// Cập nhật khoa
router.put('/:id', authenticateToken, requireAdmin, departmentController.updateDepartment);

// Xóa khoa
router.delete('/:id', authenticateToken, requireAdmin, departmentController.deleteDepartment);

module.exports = router;