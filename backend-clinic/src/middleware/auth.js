const jwt = require('jsonwebtoken');
const sql = require('mssql');

// Tạo connection pool
const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    server: '127.0.0.1',
    port: 1433,
    database: process.env.DB_NAME,
    options: {
        encrypt: false,
        trustServerCertificate: true
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

let poolPromise = sql.connect(config);

/**
 * MIDDLEWARE XÁC THỰC JWT TOKEN
 */
const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

        if (!token) {
            return res.status(401).json({ message: 'Access token không được cung cấp!' });
        }

        // Xác thực token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');

        // Kiểm tra user có tồn tại trong DB không
        const pool = await poolPromise;
        const request = pool.request();
        request.input('id', sql.VarChar, decoded.id);
        const result = await request.query(`
            SELECT tk.ma_tai_khoan, tk.email, tk.ma_vai_tro, ttnd.ho_ten, vt.ten_vai_tro
            FROM Tai_khoan tk
            JOIN Thong_tin_nguoi_dung ttnd ON tk.ma_tai_khoan = ttnd.ma_tai_khoan
            JOIN Vai_tro vt ON tk.ma_vai_tro = vt.ma_vai_tro
            WHERE tk.ma_tai_khoan = @id
        `);

        if (result.recordset.length === 0) {
            return res.status(401).json({ message: 'Token không hợp lệ - người dùng không tồn tại!' });
        }

        const user = result.recordset[0];
        req.user = {
            id: user.ma_tai_khoan,
            email: user.email,
            role: user.ma_vai_tro,
            roleName: user.ten_vai_tro,
            fullName: user.ho_ten
        };

        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ message: 'Token không hợp lệ!' });
        }
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token đã hết hạn!' });
        }
        res.status(500).json({ message: 'Lỗi xác thực token: ' + error.message });
    }
};

/**
 * MIDDLEWARE KIỂM TRA QUYỀN ADMIN
 */
const requireAdmin = (req, res, next) => {
    if (req.user.role !== 'VT01') {
        return res.status(403).json({
            message: 'Truy cập bị từ chối - Chỉ Admin mới được phép!'
        });
    }
    next();
};

/**
 * MIDDLEWARE KIỂM TRA QUYỀN PATIENT
 */
const requirePatient = (req, res, next) => {
    if (req.user.role !== 'VT02') {
        return res.status(403).json({
            message: 'Truy cập bị từ chối - Chỉ Patient mới được phép!'
        });
    }
    next();
};

/**
 * MIDDLEWARE KIỂM TRA QUYỀN (Admin hoặc Patient)
 */
const requireAuth = (req, res, next) => {
    if (!req.user || !req.user.id) {
        return res.status(401).json({ message: 'Yêu cầu xác thực!' });
    }
    next();
};

module.exports = {
    authenticateToken,
    requireAdmin,
    requirePatient,
    requireAuth
};