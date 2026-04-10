const sql = require('mssql');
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

// Tạo connection pool
let poolPromise = sql.connect(config);

/**
 * 1. ĐẶT LỊCH HẸN MỚI
 * Sửa lỗi: Lấy ma_khung_gio động để cho phép đặt nhiều ca khác nhau trong cùng 1 ngày
 */
exports.createAppointment = async (req, res) => {
    try {
        const pool = await poolPromise;
        const d = req.body;
        const ma_lh = 'LH' + Date.now().toString().slice(-5);

        // 1. Tính giờ kết thúc mặc định (+30p)
        let gio_kt = d.gio_ket_thuc_kham;
        if (!gio_kt && d.gio_bat_dau_kham) {
            const [hours, minutes] = d.gio_bat_dau_kham.split(':');
            const start = new Date(2026, 0, 1, parseInt(hours), parseInt(minutes));
            start.setMinutes(start.getMinutes() + 30);
            gio_kt = start.toTimeString().substring(0, 5);
        }

        // 2. Chèn lịch hẹn
        // Chỗ (SELECT TOP 1...) giúp lấy mã khung giờ của đúng BS đó thay vì viết cứng KG01
        const request = pool.request();
        request.input('ma_lh', sql.VarChar, ma_lh);
        request.input('ngay_kham', sql.Date, d.ngay_kham);
        request.input('mo_ta', sql.NVarChar, d.mo_ta_trieu_chung || null);
        request.input('ma_tk', sql.VarChar, d.ma_tai_khoan);
        request.input('ma_bs', sql.VarChar, d.ma_bac_si);
        request.input('gio_bd', sql.Time, d.gio_bat_dau_kham);
        request.input('gio_kt', sql.Time, gio_kt);

        await request.query(`
            INSERT INTO Lich_hen (
                ma_lich_hen, ngay_kham, mo_ta_trieu_chung, ma_tai_khoan,
                ma_khung_gio, ma_bac_si, ma_trang_thai,
                gio_bat_dau_kham, gio_ket_thuc_kham, ngay_tao
            ) VALUES (
                @ma_lh, @ngay_kham, @mo_ta, @ma_tk,
                (SELECT TOP 1 ma_khung_gio FROM Khung_gio_kham WHERE ma_bac_si = @ma_bs),
                @ma_bs, 'TT01',
                @gio_bd, @gio_kt, GETDATE()
            )
        `);

        res.status(201).json({ message: "Đặt lịch thành công!", ma_lich_hen: ma_lh, ma_trang_thai: 'TT01' });
    } catch (error) {
        // Trả về lỗi thông minh khi thực sự bị trùng giờ khám
        if (error.number === 2627 || error.code === 'EREQUEST') {
            return res.status(400).json({ message: "Bác sĩ đã có lịch hẹn vào giờ này, vui lòng chọn giờ khác!" });
        }
        res.status(500).json({ message: "Lỗi đặt lịch: " + error.message });
    }
};

/**
 * 2. XEM LỊCH SỬ (Bệnh nhân)
 */
exports.getMyHistory = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { ma_tai_khoan, page = 1, pageSize = 5 } = req.query;
        if (!ma_tai_khoan) return res.status(400).json({ message: "Thiếu mã tài khoản!" });

        const offset = (parseInt(page) - 1) * parseInt(pageSize);

        const request = pool.request();
        request.input('ma_tai_khoan', sql.VarChar, ma_tai_khoan);
        request.input('offset', sql.Int, offset);
        request.input('pageSize', sql.Int, parseInt(pageSize));

        const result = await request.query(`
            SELECT
                lh.ma_lich_hen,
                lh.ma_trang_thai,
                tt.ten_trang_thai,
                bs.ho_ten_bac_si,
                k.ten_khoa,
                lh.ngay_kham,
                CONVERT(VARCHAR(5), lh.gio_bat_dau_kham, 108) as gio_bat_dau_kham,
                llv.ma_phong
            FROM Lich_hen lh
            JOIN Bac_si bs ON lh.ma_bac_si = bs.ma_bac_si
            JOIN Khoa k ON bs.ma_khoa = k.ma_khoa
            JOIN Trang_thai tt ON lh.ma_trang_thai = tt.ma_trang_thai
            LEFT JOIN Lich_lam_viec llv ON (lh.ma_bac_si = llv.ma_bac_si AND lh.ngay_kham = llv.ngay_lam_viec)
            WHERE lh.ma_tai_khoan = @ma_tai_khoan
            ORDER BY lh.ngay_kham DESC, lh.gio_bat_dau_kham DESC
            OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY
        `);

        const totalRequest = pool.request();
        totalRequest.input('ma_tai_khoan', sql.VarChar, ma_tai_khoan);
        const totalResult = await totalRequest.query(`SELECT COUNT(*) as total FROM Lich_hen WHERE ma_tai_khoan = @ma_tai_khoan`);

        res.json({
            items: result.recordset,
            totalItems: totalResult.recordset[0].total,
            page: parseInt(page),
            pageSize: parseInt(pageSize)
        });
    } catch (error) { res.status(500).json({ message: error.message }); }
};
/**
 * 3. DANH SÁCH ADMIN
 */
exports.getAdminBookings = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { page = 1, pageSize = 10, status, date, search } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(pageSize);

        // 1. Xử lý điều kiện WHERE động
        let whereClauses = [];
        const request = pool.request();
        request.input('offset', sql.Int, offset);
        request.input('pageSize', sql.Int, parseInt(pageSize));

        if (status) {
            whereClauses.push("lh.ma_trang_thai = @status");
            request.input('status', sql.VarChar, status);
        }
        if (date) {
            whereClauses.push("lh.ngay_kham = @date");
            request.input('date', sql.Date, date);
        }
        if (search) {
            whereClauses.push("(bn.ho_ten LIKE @search OR bs.ho_ten_bac_si LIKE @search)");
            request.input('search', sql.NVarChar, `%${search}%`);
        }

        // Kết nối các điều kiện bằng chữ "AND"
        const whereString = whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

        // 2. Chạy Query lấy dữ liệu
        const result = await request.query(`
            SELECT lh.*, bn.ho_ten, bs.ho_ten_bac_si, tt.ten_trang_thai, k.ten_khoa
            FROM Lich_hen lh
            JOIN Thong_tin_nguoi_dung bn ON lh.ma_tai_khoan = bn.ma_tai_khoan
            JOIN Bac_si bs ON lh.ma_bac_si = bs.ma_bac_si
            JOIN Khoa k ON bs.ma_khoa = k.ma_khoa
            JOIN Trang_thai tt ON lh.ma_trang_thai = tt.ma_trang_thai
            ${whereString}
            ORDER BY lh.ngay_tao DESC
            OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY
        `);

        // 3. Đếm tổng số để làm phân trang
        const totalRequest = pool.request();
        if (status) totalRequest.input('status', sql.VarChar, status);
        if (date) totalRequest.input('date', sql.Date, date);
        if (search) totalRequest.input('search', sql.NVarChar, `%${search}%`);

        const totalResult = await totalRequest.query(`
            SELECT COUNT(*) as total
            FROM Lich_hen lh
            JOIN Thong_tin_nguoi_dung bn ON lh.ma_tai_khoan = bn.ma_tai_khoan
            JOIN Bac_si bs ON lh.ma_bac_si = bs.ma_bac_si
            ${whereString}
        `);

        res.json({
            items: result.recordset,
            totalItems: totalResult.recordset[0].total,
            page: parseInt(page),
            pageSize: parseInt(pageSize)
        });
    } catch (error) { res.status(500).json({ message: "Lỗi lọc lịch hẹn: " + error.message }); }
};

/**
 * 4. CHI TIẾT LỊCH HẸN
 */
exports.getBookingDetail = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { id } = req.params;

        const request = pool.request();
        request.input('id', sql.VarChar, id);

        const result = await request.query(`
            SELECT
                lh.ma_lich_hen, lh.ma_trang_thai, tt.ten_trang_thai, lh.ngay_tao,
                lh.ngay_kham,
                CONVERT(VARCHAR(5), lh.gio_bat_dau_kham, 108) as gio_bat_dau_kham,
                CONVERT(VARCHAR(5), lh.gio_ket_thuc_kham, 108) as gio_ket_thuc_kham,
                lh.mo_ta_trieu_chung,
                bn.ho_ten as benh_nhan,
                k.ten_khoa as khoa,
                bs.ho_ten_bac_si as bac_si,
                llv.ma_phong
            FROM Lich_hen lh
            JOIN Thong_tin_nguoi_dung bn ON lh.ma_tai_khoan = bn.ma_tai_khoan
            JOIN Bac_si bs ON lh.ma_bac_si = bs.ma_bac_si
            JOIN Khoa k ON bs.ma_khoa = k.ma_khoa
            JOIN Trang_thai tt ON lh.ma_trang_thai = tt.ma_trang_thai
            LEFT JOIN Lich_lam_viec llv ON (lh.ma_bac_si = llv.ma_bac_si AND lh.ngay_kham = llv.ngay_lam_viec)
            WHERE lh.ma_lich_hen = @id
        `);

        if (!result.recordset.length) return res.status(404).json({ message: "Không tìm thấy lịch hẹn" });
        res.json(result.recordset[0]);
    } catch (error) { res.status(500).json({ message: error.message }); }
};

/**
 * 5. HỦY LỊCH HẸN (CHẶN TRƯỚC 2 TIẾNG)
 */
exports.cancelBooking = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { id } = req.params;

        const request = pool.request();
        request.input('id', sql.VarChar, id);

        const result = await request.query(
            `SELECT ngay_kham, CONVERT(VARCHAR(5), gio_bat_dau_kham, 108) as gio_bd FROM Lich_hen WHERE ma_lich_hen = @id`
        );

        if (!result.recordset.length) return res.status(404).json({ message: "Mã lịch hẹn không tồn tại!" });

        const booking = result.recordset[0];
        const now = new Date();
        const appointmentTime = new Date(`${booking.ngay_kham}T${booking.gio_bd}:00`);
        const diffInHours = (appointmentTime - now) / (1000 * 60 * 60);

        if (diffInHours < 2) {
            return res.status(400).json({ message: "Chỉ được hủy lịch hẹn trước giờ khám ít nhất 2 tiếng!" });
        }

        const updateRequest = pool.request();
        updateRequest.input('id', sql.VarChar, id);
        await updateRequest.query(`UPDATE Lich_hen SET ma_trang_thai = 'TT02', ngay_cap_nhat = GETDATE() WHERE ma_lich_hen = @id`);

        res.json({ message: "Đã hủy lịch hẹn thành công!", ma_lich_hen: id, ma_trang_thai: 'TT02' });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

/**
 * 6. CẬP NHẬT TRẠNG THÁI / DỜI LỊCH (CHẶN TRƯỚC 2 TIẾNG)
 */
exports.updateBooking = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { id } = req.params;
        const { ngay_kham, gio_bat_dau_kham, ma_bac_si, ma_trang_thai } = req.body;

        // 1. Lấy thông tin hiện tại
        const currentRequest = pool.request();
        currentRequest.input('id', sql.VarChar, id);

        const currentResult = await currentRequest.query(
            `SELECT ngay_kham, ma_bac_si, CONVERT(VARCHAR(5), gio_bat_dau_kham, 108) as gio_bd
             FROM Lich_hen WHERE ma_lich_hen = @id`
        );

        if (!currentResult.recordset.length) return res.status(404).json({ message: "Không tìm thấy lịch hẹn!" });

        const current = currentResult.recordset[0];
        const targetDate = ngay_kham || current.ngay_kham;
        const targetDoctor = ma_bac_si || current.ma_bac_si;
        const targetTime = gio_bat_dau_kham || current.gio_bd;

        // 2. 🛡️ CHẶN TRÙNG LỊCH (Giữ nguyên để đảm bảo bác sĩ không bị phân thân)
        if (ngay_kham || gio_bat_dau_kham || ma_bac_si) {
            const conflictRequest = pool.request();
            conflictRequest.input('targetDoctor', sql.VarChar, targetDoctor);
            conflictRequest.input('targetDate', sql.Date, targetDate);
            conflictRequest.input('targetTime', sql.Time, targetTime);
            conflictRequest.input('id', sql.VarChar, id);

            const conflictResult = await conflictRequest.query(`
                SELECT ma_lich_hen FROM Lich_hen
                WHERE ma_bac_si = @targetDoctor
                AND ngay_kham = @targetDate
                AND gio_bat_dau_kham = @targetTime
                AND ma_lich_hen <> @id
                AND ma_trang_thai <> 'TT02'
            `);

            if (conflictResult.recordset.length > 0) {
                return res.status(400).json({
                    message: `Bác sĩ đã bận vào lúc ${targetTime} ngày ${targetDate}!`
                });
            }
        }

        // 3. Tính lại giờ kết thúc (+30p)
        let gio_kt_final = null;
        if (targetTime) {
            const [h, m] = targetTime.split(':');
            const dateObj = new Date(2026, 0, 1, parseInt(h), parseInt(m));
            dateObj.setMinutes(dateObj.getMinutes() + 30);
            gio_kt_final = dateObj.toTimeString().substring(0, 5);
        }

        // 4. CẬP NHẬT (Không có ghi_chu_admin)
        const updateRequest = pool.request();
        updateRequest.input('ma_bs', sql.VarChar, ma_bac_si || null);
        updateRequest.input('ngay', sql.Date, ngay_kham || null);
        updateRequest.input('gio_bd', sql.Time, gio_bat_dau_kham || null);
        updateRequest.input('gio_kt', sql.Time, gio_kt_final || null);
        updateRequest.input('status', sql.VarChar, ma_trang_thai || null);
        updateRequest.input('id', sql.VarChar, id);

        await updateRequest.query(`
            UPDATE Lich_hen
            SET ma_bac_si = ISNULL(@ma_bs, ma_bac_si),
                ngay_kham = ISNULL(@ngay, ngay_kham),
                gio_bat_dau_kham = ISNULL(@gio_bd, gio_bat_dau_kham),
                gio_ket_thuc_kham = ISNULL(@gio_kt, gio_ket_thuc_kham),
                ma_trang_thai = ISNULL(@status, ma_trang_thai),
                ngay_cap_nhat = GETDATE()
            WHERE ma_lich_hen = @id
        `);

        res.json({ message: "Cập nhật lịch hẹn thành công!", ma_lich_hen: id });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

/**
 * 7. LẤY DANH SÁCH GIỜ ĐÃ BỊ CHIẾM
 * FE dùng để tô xám / disable slot đã có người đặt
 */
exports.getOccupiedSlots = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { ma_bac_si, ngay_kham } = req.query;

        if (!ma_bac_si || !ngay_kham) {
            return res.status(400).json({
                message: "Thiếu ma_bac_si hoặc ngay_kham!"
            });
        }

        const request = pool.request();
        request.input('ma_bac_si', sql.VarChar, ma_bac_si);
        request.input('ngay_kham', sql.Date, ngay_kham);

        const result = await request.query(`
            SELECT
                ma_lich_hen,
                CONVERT(VARCHAR(5), gio_bat_dau_kham, 108) AS gio_bat_dau_kham,
                CONVERT(VARCHAR(5), gio_ket_thuc_kham, 108) AS gio_ket_thuc_kham
            FROM Lich_hen
            WHERE ma_bac_si = @ma_bac_si
              AND ngay_kham = @ngay_kham
              AND ma_trang_thai = 'TT01'
            ORDER BY gio_bat_dau_kham
        `);

        res.json({
            ma_bac_si,
            ngay_kham,
            occupiedSlots: result.recordset
        });
    } catch (error) {
        res.status(500).json({
            message: "Lỗi lấy danh sách giờ đã đặt: " + error.message
        });
    }
};


/**
 * 8. LẤY DANH SÁCH GIỜ CÒN TRỐNG
 * FE dùng để render available = true/false
 */
exports.getAvailableSlots = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { ma_bac_si, ngay_kham } = req.query;

        if (!ma_bac_si || !ngay_kham) {
            return res.status(400).json({
                message: "Thiếu ma_bac_si hoặc ngay_kham!"
            });
        }

        // Có thể đổi mảng này theo khung giờ thực tế của phòng khám
        const allSlots = [
            "07:00", "07:30", "08:00", "08:30",
            "09:00", "09:30", "10:00", "10:30",
            "13:30", "14:00", "14:30", "15:00", "15:30", "16:00"
        ];

        const request = pool.request();
        request.input('ma_bac_si', sql.VarChar, ma_bac_si);
        request.input('ngay_kham', sql.Date, ngay_kham);

        const result = await request.query(`
            SELECT CONVERT(VARCHAR(5), gio_bat_dau_kham, 108) AS time
            FROM Lich_hen
            WHERE ma_bac_si = @ma_bac_si
              AND ngay_kham = @ngay_kham
              AND ma_trang_thai = 'TT01'
            ORDER BY gio_bat_dau_kham
        `);

        const bookedTimes = result.recordset.map(item => item.time);

        const slots = allSlots.map(time => ({
            time,
            available: !bookedTimes.includes(time)
        }));

        res.json({
            ma_bac_si,
            ngay_kham,
            slots
        });
    } catch (error) {
        res.status(500).json({
            message: "Lỗi lấy danh sách khung giờ: " + error.message
        });
    }
};