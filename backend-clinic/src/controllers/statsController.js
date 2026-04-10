const { sequelize } = require('../models');
const { QueryTypes } = require('sequelize');

// 1. Lấy 4 thẻ thống kê: /api/admin/stats/summary
exports.getSummaryStats = async (req, res) => {
    try {
        const stats = await sequelize.query(`
            SELECT 
                ISNULL((SELECT COUNT(DISTINCT ma_tai_khoan) FROM Lich_hen WHERE ngay_kham = CAST(GETDATE() AS DATE)), 0) as tong_benh_nhan_hom_nay,
                ISNULL((SELECT COUNT(*) FROM Lich_hen WHERE ngay_kham = CAST(GETDATE() AS DATE)), 0) as tong_lich_hen_hom_nay,
                ISNULL((SELECT COUNT(DISTINCT ma_bac_si) FROM Lich_lam_viec WHERE ngay_lam_viec = CAST(GETDATE() AS DATE)), 0) as tong_bac_si_dang_lam,
                ISNULL((SELECT COUNT(*) FROM Lich_hen WHERE ngay_kham = CAST(GETDATE() AS DATE) AND ma_trang_thai = 'TT02'), 0) as tong_lich_da_huy_hom_nay
        `, { type: QueryTypes.SELECT });
        res.json(stats[0]);
    } catch (error) {
        res.status(500).json({ message: "Lỗi lấy thống kê: " + error.message });
    }
};

// 2. Dữ liệu biểu đồ (Jan, Feb, Mar...): /api/admin/stats/growth
exports.getGrowthChart = async (req, res) => {
    try {
        const data = await sequelize.query(`
            SELECT FORMAT(ngay_kham, 'MMM') as label, COUNT(DISTINCT ma_tai_khoan) as count
            FROM Lich_hen
            WHERE ngay_kham >= DATEADD(month, -5, GETDATE())
            GROUP BY FORMAT(ngay_kham, 'MMM'), MONTH(ngay_kham)
            ORDER BY MONTH(ngay_kham) ASC
        `, { type: QueryTypes.SELECT });
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 3. Hoạt động gần đây: /api/admin/stats/activities
exports.getRecentActivities = async (req, res) => {
    try {
        const logs = await sequelize.query(`
            SELECT TOP 10
                CASE WHEN lh.ma_trang_thai = 'TT01' THEN 'success' ELSE 'info' END as type,
                N'Lịch hẹn mới với BS. ' + bs.ho_ten_bac_si as message,
                lh.ngay_tao as time
            FROM Lich_hen lh
            JOIN Bac_si bs ON lh.ma_bac_si = bs.ma_bac_si
            ORDER BY lh.ngay_tao DESC
        `, { type: QueryTypes.SELECT });
        res.json(logs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 4. Bác sĩ trực hôm nay: /api/admin/stats/today-doctors
exports.getTodayDoctors = async (req, res) => {
    try {
        const doctors = await sequelize.query(`
            SELECT DISTINCT bs.ma_bac_si, bs.ho_ten_bac_si, k.ten_khoa, 'online' as status
            FROM Lich_lam_viec llv
            JOIN Bac_si bs ON llv.ma_bac_si = bs.ma_bac_si
            JOIN Khoa k ON bs.ma_khoa = k.ma_khoa
            WHERE llv.ngay_lam_viec = CAST(GETDATE() AS DATE)
        `, { type: QueryTypes.SELECT });
        res.json(doctors);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};