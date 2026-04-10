const { sequelize } = require('../models');
const { QueryTypes } = require('sequelize');

/**
 * 1. Xem lịch làm việc thực tế (Admin - Mục E)
 */
exports.getSchedules = async (req, res) => {
    try {
        const { doctorId } = req.query;
        if (!doctorId) return res.status(400).json({ message: "Vui lòng cung cấp mã bác sĩ (doctorId)!" });

        const results = await sequelize.query(`
            SELECT 
                ngay_lam_viec as date,
                ma_phong as room,
                MAX(CASE WHEN ca_lam = N'Ca sáng' THEN 1 ELSE 0 END) as morning,
                MAX(CASE WHEN ca_lam = N'Ca chiều' THEN 1 ELSE 0 END) as afternoon
            FROM Lich_lam_viec
            WHERE ma_bac_si = :doctorId
            GROUP BY ngay_lam_viec, ma_phong
            ORDER BY ngay_lam_viec ASC
        `, { 
            replacements: { doctorId },
            type: QueryTypes.SELECT 
        });

        res.json({ items: results });
    } catch (error) {
        res.status(500).json({ message: "Lỗi hệ thống!", error: error.message });
    }
};

/**
 * 2. Lưu cấu hình giờ làm & Tái tạo lịch cho 1 bác sĩ (Admin - Mục E & F)
 */
exports.configWorkingHours = async (req, res) => {
    try {
        const data = req.body;
        if (!data.ma_bac_si || !data.ngay_hieu_luc) {
            return res.status(400).json({ message: "Thiếu mã bác sĩ hoặc ngày hiệu lực!" });
        }

        const ma_cau_hinh = 'CH' + Date.now().toString().slice(-4);

        await sequelize.query(`
            EXEC dbo.sp_DoiGioLamBacSi 
                @ma_cau_hinh = :ma_cau_hinh, @ma_bac_si = :ma_bac_si, 
                @ngay_hieu_luc = :ngay_hieu_luc, @gio_sang_bat_dau = :gio_sang_bat_dau, 
                @gio_sang_ket_thuc = :gio_sang_ket_thuc, @gio_chieu_bat_dau = :gio_chieu_bat_dau, 
                @gio_chieu_ket_thuc = :gio_chieu_ket_thuc, @so_ngay_tao_lich = 30, @ghi_chu = :ghi_chu
        `, {
            replacements: {
                ma_cau_hinh, ma_bac_si: data.ma_bac_si, ngay_hieu_luc: data.ngay_hieu_luc,
                gio_sang_bat_dau: data.gio_sang_bat_dau, gio_sang_ket_thuc: data.gio_sang_ket_thuc,
                gio_chieu_bat_dau: data.gio_chieu_bat_dau, gio_chieu_ket_thuc: data.gio_chieu_ket_thuc,
                ghi_chu: data.ghi_chu || null
            }
        });

        res.json({ message: "Cập nhật khung giờ và tái tạo lịch thành công!" });
    } catch (error) {
        res.status(500).json({ message: "Lỗi SQL: " + error.message });
    }
};

/**
 * 3. Sinh lịch làm việc hàng loạt cho TẤT CẢ bác sĩ (Admin - Mục F)
 * ĐÃ THÊM LOGIC KIỂM TRA TRÙNG LẶP
 */
exports.generateSchedules = async (req, res) => {
    try {
        const { tu_ngay, so_ngay } = req.body;
        const days = so_ngay || 30;

        if (!tu_ngay) return res.status(400).json({ message: "Vui lòng chọn ngày bắt đầu!" });

        // --- BƯỚC DỌN DẸP LỊCH TRÙNG ---
        // Xóa những ca trực TRỐNG (chưa có người đặt khám) trong khoảng thời gian sắp sinh lịch
        // Điều này giúp ghi đè lịch mới theo cấu hình giờ làm mới nhất của bác sĩ
        await sequelize.query(`
            DELETE FROM Lich_lam_viec 
            WHERE ngay_lam_viec BETWEEN :tu_ngay AND DATEADD(day, :so_ngay, :tu_ngay)
            AND NOT EXISTS (
                SELECT 1 FROM Lich_hen 
                WHERE Lich_hen.ma_bac_si = Lich_lam_viec.ma_bac_si 
                AND Lich_hen.ngay_kham = Lich_lam_viec.ngay_lam_viec
            )
        `, { 
            replacements: { tu_ngay, so_ngay: days } 
        });

        // --- BƯỚC SINH LỊCH MỚI ---
        await sequelize.query(`
            EXEC dbo.sp_TaoLichMacDinhChoTatCaBacSi 
                @tu_ngay = :tu_ngay, @so_ngay = :so_ngay
        `, { 
            replacements: { tu_ngay, so_ngay: days } 
        });

        res.json({ 
            message: `Hệ thống đã dọn dẹp lịch cũ (ca trống) và tái tạo lịch mới cho ${days} ngày kể từ ${tu_ngay}!` 
        });
    } catch (error) {
        res.status(500).json({ message: "Lỗi sinh lịch: " + error.message });
    }
};

/**
 * 4. Tạo lịch làm việc thủ công (Admin - Mục F)
 */
exports.createManualSchedule = async (req, res) => {
    try {
        const data = req.body;
        await sequelize.query(`
            INSERT INTO Lich_lam_viec (ngay_lam_viec, gio_bat_dau, gio_ket_thuc, ca_lam, ma_bac_si, ma_phong)
            VALUES (:ngay_lam_viec, :gio_bat_dau, :gio_ket_thuc, :ca_lam, :ma_bac_si, :ma_phong)
        `, { replacements: data });
        res.json({ message: "Gán lịch thủ công thành công!" });
    } catch (error) {
        res.status(500).json({ message: "Lỗi dữ liệu không hợp lệ!" });
    }
};

/**
 * 5. Lấy giờ khám trống (Bệnh nhân - Mục B)
 */
exports.getAvailableSlots = async (req, res) => {
    try {
        const { doctorId, date } = req.query;
        if (!doctorId || !date) return res.status(400).json({ message: "Thiếu mã bác sĩ hoặc ngày!" });

        const config = await sequelize.query(`
            SELECT TOP 1 
                CONVERT(VARCHAR(5), c.gio_sang_bat_dau, 108) as gsbđ, 
                CONVERT(VARCHAR(5), c.gio_sang_ket_thuc, 108) as gskt, 
                CONVERT(VARCHAR(5), c.gio_chieu_bat_dau, 108) as gcbđ, 
                CONVERT(VARCHAR(5), c.gio_chieu_ket_thuc, 108) as gckt, 
                k.thoi_luong_phut
            FROM Cau_hinh_gio_lam_bac_si c 
            JOIN Khung_gio_kham k ON c.ma_bac_si = k.ma_bac_si
            WHERE c.ma_bac_si = :doctorId AND c.trang_thai = N'Đang áp dụng' AND c.ngay_hieu_luc <= :date
            ORDER BY c.ngay_hieu_luc DESC
        `, { replacements: { doctorId, date }, type: QueryTypes.SELECT });

        if (!config.length) return res.status(404).json({ message: "Bác sĩ không có lịch làm việc ngày này!" });

        const booked = await sequelize.query(`
            SELECT CONVERT(VARCHAR(5), gio_bat_dau_kham, 108) as gio 
            FROM Lich_hen 
            WHERE ma_bac_si = :doctorId AND ngay_kham = :date AND ma_trang_thai = 'TT01'
        `, { replacements: { doctorId, date }, type: QueryTypes.SELECT });
        
        const bookedTimes = booked.map(b => b.gio);
        const duration = config[0].thoi_luong_phut || 30;

        const split = (s, e) => {
            let res = []; if (!s || !e) return res;
            let [sh, sm] = s.split(':').map(Number);
            let [eh, em] = e.split(':').map(Number);
            for (let c = sh * 60 + sm; c < eh * 60 + em; c += duration) {
                let h = Math.floor(c / 60).toString().padStart(2, '0');
                let m = (c % 60).toString().padStart(2, '0');
                let t = `${h}:${m}`;
                res.push({ time: t, available: !bookedTimes.includes(t) });
            }
            return res;
        };

        const allSlots = [
            ...split(config[0].gsbđ, config[0].gskt),
            ...split(config[0].gcbđ, config[0].gckt)
        ];

        res.json({ doctorId, date, slots: allSlots });
    } catch (error) {
        res.status(500).json({ message: "Lỗi Slots: " + error.message });
    }
};