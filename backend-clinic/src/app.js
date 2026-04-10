const express = require('express');
const cors = require('cors');
require('dotenv').config();

// --- 1. IMPORT ROUTES ---
const authRoutes = require('./routes/authRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const scheduleRoutes = require('./routes/scheduleRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const statsRoutes = require('./routes/statsRoutes');

const app = express();

// --- 2. THIẾT LẬP MIDDLEWARE ---
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- 3. HEALTH CHECK ---
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// --- 4. ĐĂNG KÝ CÁC ĐƯỜNG DẪN API ---

// Authentication routes
app.use('/api/auth', authRoutes);

// Department routes
app.use('/api/departments', departmentRoutes);

// Doctor routes
app.use('/api/doctors', doctorRoutes);

// Schedule routes
app.use('/api/schedules', scheduleRoutes);

// Appointment/Booking routes
app.use('/api/appointments', appointmentRoutes);

// Admin stats routes
app.use('/api/admin/stats', statsRoutes);

// --- 5. ERROR HANDLING MIDDLEWARE ---
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        message: 'Đã xảy ra lỗi server!',
        error: process.env.NODE_ENV === 'development' ? err.message : {}
    });
});

// --- 6. 404 HANDLER ---
app.use((req, res) => {
    res.status(404).json({ message: 'API endpoint không tồn tại!' });
});

// --- 7. KHỞI CHẠY SERVER ---
const startServer = async () => {
    try {
        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log('-------------------------------------------');
            console.log('🚀 CLINICARE SYSTEM - SERVER STARTED');
            console.log('✅ Sử dụng SQL Server với mssql package');
            console.log('📂 Database: ' + process.env.DB_NAME);
            console.log('-------------------------------------------');
            console.log(`🌐 URL: http://localhost:${PORT}`);
            console.log(`🔐 Auth: /api/auth`);
            console.log(`🏥 Departments: /api/departments`);
            console.log(`👨‍⚕️ Doctors: /api/doctors`);
            console.log(`📅 Appointments: /api/appointments`);
            console.log('-------------------------------------------');
        });
    } catch (error) {
        console.log('-------------------------------------------');
        console.error('❌ LỖI KHỞI ĐỘNG SERVER!');
        console.error('Chi tiết:', error.message);
        console.log('-------------------------------------------');
    }
};

startServer();