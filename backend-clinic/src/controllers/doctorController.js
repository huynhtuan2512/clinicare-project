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
 * 1. LẤY DANH SÁCH BÁC SĨ THEO KHOA
 */
exports.getDoctors = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { dept_id, featured, search, page = 1, pageSize = 10 } = req.query;

        const request = pool.request();
        let query = `
            SELECT bs.*, k.ten_khoa
            FROM Bac_si bs
            JOIN Khoa k ON bs.ma_khoa = k.ma_khoa
            WHERE 1=1
        `;

        // Lọc theo khoa
        if (dept_id) {
            query += ` AND bs.ma_khoa = @dept_id`;
            request.input('dept_id', sql.VarChar, dept_id);
        }

        // Tìm kiếm theo tên
        if (search) {
            query += ` AND bs.ho_ten_bac_si LIKE @search`;
            request.input('search', sql.NVarChar, `%${search}%`);
        }

        // Bác sĩ nổi bật (top kinh nghiệm)
        if (featured === 'true') {
            query += ` ORDER BY bs.so_nam_kinh_nghiem DESC`;
            query = `SELECT TOP 5 ${query.substring(16)}`; // Loại bỏ SELECT và thêm TOP 5
        } else {
            // Phân trang cho danh sách thường
            const offset = (parseInt(page) - 1) * parseInt(pageSize);
            request.input('offset', sql.Int, offset);
            request.input('pageSize', sql.Int, parseInt(pageSize));

            query += ` ORDER BY bs.ho_ten_bac_si
                      OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY`;
        }

        const result = await request.query(query);

        const doctors = result.recordset.map(doc => ({
            ma_bac_si: doc.ma_bac_si,
            ho_ten_bac_si: doc.ho_ten_bac_si,
            chuyen_khoa: doc.chuyen_khoa,
            so_dien_thoai: doc.so_dien_thoai,
            email: doc.email,
            chuc_danh: doc.chuc_danh,
            so_nam_kinh_nghiem: doc.so_nam_kinh_nghiem,
            ten_khoa: doc.ten_khoa,
            gioi_tinh: doc.gioi_tinh,
            ngay_sinh: doc.ngay_sinh,
            dia_chi: doc.dia_chi,
            mo_ta_kinh_nghiem: doc.mo_ta_kinh_nghiem
        }));

        // Nếu không phải featured, thêm thông tin phân trang
        if (featured !== 'true') {
            // Đếm tổng số
            let countQuery = `
                SELECT COUNT(*) as total
                FROM Bac_si bs
                WHERE 1=1
            `;

            const countRequest = pool.request();
            if (dept_id) {
                countQuery += ` AND bs.ma_khoa = @dept_id`;
                countRequest.input('dept_id', sql.VarChar, dept_id);
            }
            if (search) {
                countQuery += ` AND bs.ho_ten_bac_si LIKE @search`;
                countRequest.input('search', sql.NVarChar, `%${search}%`);
            }

            const countResult = await countRequest.query(countQuery);

            return res.json({
                items: doctors,
                totalItems: countResult.recordset[0].total,
                page: parseInt(page),
                pageSize: parseInt(pageSize)
            });
        }

        res.json(doctors);
    } catch (error) {
        res.status(500).json({ message: "Lỗi lấy danh sách bác sĩ: " + error.message });
    }
};

/**
 * 2. LẤY CHI TIẾT BÁC SĨ THEO ID
 */
exports.getDoctorById = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { id } = req.params;

        const request = pool.request();
        request.input('id', sql.VarChar, id);

        const result = await request.query(`
            SELECT bs.*, k.ten_khoa
            FROM Bac_si bs
            JOIN Khoa k ON bs.ma_khoa = k.ma_khoa
            WHERE bs.ma_bac_si = @id
        `);

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: "Không tìm thấy bác sĩ!" });
        }

        const doc = result.recordset[0];
        res.json({
            ma_bac_si: doc.ma_bac_si,
            ho_ten_bac_si: doc.ho_ten_bac_si,
            chuyen_khoa: doc.chuyen_khoa,
            so_dien_thoai: doc.so_dien_thoai,
            email: doc.email,
            chuc_danh: doc.chuc_danh,
            so_nam_kinh_nghiem: doc.so_nam_kinh_nghiem,
            ten_khoa: doc.ten_khoa,
            gioi_tinh: doc.gioi_tinh,
            ngay_sinh: doc.ngay_sinh,
            dia_chi: doc.dia_chi,
            mo_ta_kinh_nghiem: doc.mo_ta_kinh_nghiem
        });
    } catch (error) {
        res.status(500).json({ message: "Lỗi lấy thông tin bác sĩ: " + error.message });
    }
};

/**
 * 3. LẤY KHUNG GIỜ KHÁM CỦA BÁC SĨ
 */
exports.getDoctorSlots = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { doctor_id, date } = req.query;

        if (!doctor_id || !date) {
            return res.status(400).json({ message: "Thiếu doctor_id hoặc date!" });
        }

        const request = pool.request();
        request.input('doctor_id', sql.VarChar, doctor_id);
        request.input('date', sql.Date, date);

        // Lấy khung giờ đã đặt
        const bookedResult = await request.query(`
            SELECT CONVERT(VARCHAR(5), gio_bat_dau_kham, 108) as time
            FROM Lich_hen
            WHERE ma_bac_si = @doctor_id
              AND ngay_kham = @date
              AND ma_trang_thai = 'TT01'
        `);

        const bookedTimes = bookedResult.recordset.map(item => item.time);

        // Khung giờ mặc định (có thể config trong DB sau)
        const allSlots = [
            "07:00", "07:30", "08:00", "08:30",
            "09:00", "09:30", "10:00", "10:30",
            "13:30", "14:00", "14:30", "15:00", "15:30", "16:00"
        ];

        const slots = allSlots.map(time => ({
            time,
            available: !bookedTimes.includes(time)
        }));

        res.json({
            doctor_id,
            date,
            slots
        });
    } catch (error) {
        res.status(500).json({ message: "Lỗi lấy khung giờ: " + error.message });
    }
};

/**
 * 4. TẠO BÁC SĨ MỚI (Admin)
 */
exports.createDoctor = async (req, res) => {
    try {
        const pool = await poolPromise;
        const {
            ho_ten_bac_si, gioi_tinh, ngay_sinh, so_dien_thoai, email,
            chuc_danh, chuyen_khoa, so_nam_kinh_nghiem, dia_chi,
            mo_ta_kinh_nghiem, ma_khoa
        } = req.body;

        const ma_bac_si = 'BS' + Date.now().toString().slice(-4);

        const request = pool.request();
        request.input('ma_bac_si', sql.VarChar, ma_bac_si);
        request.input('ho_ten_bac_si', sql.NVarChar, ho_ten_bac_si);
        request.input('gioi_tinh', sql.NVarChar, gioi_tinh);
        request.input('ngay_sinh', sql.Date, ngay_sinh);
        request.input('so_dien_thoai', sql.VarChar, so_dien_thoai);
        request.input('email', sql.VarChar, email);
        request.input('chuc_danh', sql.NVarChar, chuc_danh);
        request.input('chuyen_khoa', sql.NVarChar, chuyen_khoa);
        request.input('so_nam_kinh_nghiem', sql.Int, so_nam_kinh_nghiem);
        request.input('dia_chi', sql.NVarChar, dia_chi);
        request.input('mo_ta_kinh_nghiem', sql.NVarChar, mo_ta_kinh_nghiem);
        request.input('ma_khoa', sql.VarChar, ma_khoa);

        await request.query(`
            INSERT INTO Bac_si (
                ma_bac_si, ho_ten_bac_si, gioi_tinh, ngay_sinh, so_dien_thoai, email,
                chuc_danh, chuyen_khoa, so_nam_kinh_nghiem, dia_chi, mo_ta_kinh_nghiem, ma_khoa
            ) VALUES (
                @ma_bac_si, @ho_ten_bac_si, @gioi_tinh, @ngay_sinh, @so_dien_thoai, @email,
                @chuc_danh, @chuyen_khoa, @so_nam_kinh_nghiem, @dia_chi, @mo_ta_kinh_nghiem, @ma_khoa
            )
        `);

        res.status(201).json({
            message: "Tạo bác sĩ thành công!",
            ma_bac_si,
            ho_ten_bac_si
        });
    } catch (error) {
        res.status(500).json({ message: "Lỗi tạo bác sĩ: " + error.message });
    }
};

/**
 * 5. CẬP NHẬT BÁC SĨ (Admin)
 */
exports.updateDoctor = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { id } = req.params;
        const {
            ho_ten_bac_si, gioi_tinh, ngay_sinh, so_dien_thoai, email,
            chuc_danh, chuyen_khoa, so_nam_kinh_nghiem, dia_chi,
            mo_ta_kinh_nghiem, ma_khoa
        } = req.body;

        const request = pool.request();
        request.input('id', sql.VarChar, id);
        request.input('ho_ten_bac_si', sql.NVarChar, ho_ten_bac_si);
        request.input('gioi_tinh', sql.NVarChar, gioi_tinh);
        request.input('ngay_sinh', sql.Date, ngay_sinh);
        request.input('so_dien_thoai', sql.VarChar, so_dien_thoai);
        request.input('email', sql.VarChar, email);
        request.input('chuc_danh', sql.NVarChar, chuc_danh);
        request.input('chuyen_khoa', sql.NVarChar, chuyen_khoa);
        request.input('so_nam_kinh_nghiem', sql.Int, so_nam_kinh_nghiem);
        request.input('dia_chi', sql.NVarChar, dia_chi);
        request.input('mo_ta_kinh_nghiem', sql.NVarChar, mo_ta_kinh_nghiem);
        request.input('ma_khoa', sql.VarChar, ma_khoa);

        const result = await request.query(`
            UPDATE Bac_si
            SET ho_ten_bac_si = @ho_ten_bac_si,
                gioi_tinh = @gioi_tinh,
                ngay_sinh = @ngay_sinh,
                so_dien_thoai = @so_dien_thoai,
                email = @email,
                chuc_danh = @chuc_danh,
                chuyen_khoa = @chuyen_khoa,
                so_nam_kinh_nghiem = @so_nam_kinh_nghiem,
                dia_chi = @dia_chi,
                mo_ta_kinh_nghiem = @mo_ta_kinh_nghiem,
                ma_khoa = @ma_khoa
            WHERE ma_bac_si = @id
        `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ message: "Không tìm thấy bác sĩ để cập nhật" });
        }

        res.json({ message: "Cập nhật bác sĩ thành công!" });
    } catch (error) {
        res.status(500).json({ message: "Lỗi cập nhật bác sĩ: " + error.message });
    }
};

/**
 * 6. XÓA BÁC SĨ (Admin)
 */
exports.deleteDoctor = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { id } = req.params;

        const request = pool.request();
        request.input('id', sql.VarChar, id);

        const result = await request.query(`DELETE FROM Bac_si WHERE ma_bac_si = @id`);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ message: "Không tìm thấy bác sĩ để xóa" });
        }

        res.json({ message: "Xóa bác sĩ thành công!" });
    } catch (error) {
        res.status(500).json({ message: "Lỗi xóa bác sĩ: " + error.message });
    }
};

/**
 * 2. LẤY CHI TIẾT 1 BÁC SĨ (Module E)
 */
exports.getDoctorById = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.query; // Nhận role từ URL (ví dụ: ?role=patient)

        const doctor = await Bac_si.findOne({
            where: { ma_bac_si: id },
            include: [{ model: Khoa, as: 'Department', attributes: ['ten_khoa'] }]
        });

        if (!doctor) return res.status(404).json({ message: "Không tìm thấy bác sĩ!" });

        // Lấy giờ làm việc
        const workingHours = await sequelize.query(`
            SELECT TOP 1 
                CONVERT(VARCHAR(5), gio_sang_bat_dau, 108) as sang_bd, 
                CONVERT(VARCHAR(5), gio_sang_ket_thuc, 108) as sang_kt, 
                CONVERT(VARCHAR(5), gio_chieu_bat_dau, 108) as chieu_bd, 
                CONVERT(VARCHAR(5), gio_chieu_ket_thuc, 108) as chieu_kt
            FROM Cau_hinh_gio_lam_bac_si
            WHERE ma_bac_si = :id AND trang_thai = N'Đang áp dụng'
            ORDER BY ngay_hieu_luc DESC
        `, { replacements: { id }, type: QueryTypes.SELECT });

        // CHUYỂN DỮ LIỆU SANG OBJECT THƯỜNG ĐỂ XỬ LÝ
        let result = {
            ...doctor.get({ plain: true }),
            ten_khoa: doctor.Department?.ten_khoa || 'Chưa xác định',
            gio_lam_viec: workingHours[0] || null
        };

        // --- 🛡️ LOGIC PHÂN QUYỀN HIỂN THỊ ---
        if (role === 'patient') {
            // Nếu là bệnh nhân, xóa sạch các trường nhạy cảm
            delete result.email;
            delete result.so_dien_thoai;
            delete result.dia_chi;
            delete result.ngay_sinh;
            delete result.ma_khoa;
            delete result.Department; // Ẩn luôn cái Object lồng cho gọn
        }

        res.json(result);
    } catch (error) { 
        res.status(500).json({ message: "Lỗi lấy chi tiết bác sĩ: " + error.message }); 
    }
};

/**
 * 3. THÊM MỚI BÁC SĨ (Admin)
 */
exports.createDoctor = async (req, res) => {
    try {
        const d = req.body;
        const ma_bs = 'BS' + Date.now().toString().slice(-4);
        const newDoctor = await Bac_si.create({ ...d, ma_bac_si: ma_bs });
        res.status(201).json({ 
            message: "Thêm bác sĩ thành công!", 
            ma_bac_si: newDoctor.ma_bac_si,
            ho_ten_bac_si: newDoctor.ho_ten_bac_si 
        });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

/**
 * 4. CHỈNH SỬA THÔNG TIN BÁC SĨ (Admin - PUT)
 */
exports.updateDoctor = async (req, res) => {
    try {
        const { id } = req.params;
        await Bac_si.update(req.body, { where: { ma_bac_si: id } });
        res.json({ message: "Lưu thay đổi info bác sĩ thành công!" });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

/**
 * 5. XÓA BÁC SĨ (Admin)
 */
exports.deleteDoctor = async (req, res) => {
    try {
        const { id } = req.params;
        await Bac_si.destroy({ where: { ma_bac_si: id } });
        res.json({ message: "Xóa bác sĩ thành công!" });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

/**
 * 6. CHỈNH SỬA GIỜ LÀM (Module E - Admin)
 */
exports.configWorkingHours = async (req, res) => {
    try {
        const { ma_bac_si, sang_bd, sang_kt, chieu_bd, chieu_kt, ngay_hieu_luc } = req.body;
        const ma_ch = 'CH' + Date.now().toString().slice(-4);

        await sequelize.query(`
            INSERT INTO Cau_hinh_gio_lam_bac_si 
            (ma_cau_hinh, ma_bac_si, gio_sang_bat_dau, gio_sang_ket_thuc, gio_chieu_bat_dau, gio_chieu_ket_thuc, ngay_hieu_luc, trang_thai)
            VALUES (:ma_ch, :ma_bac_si, :sang_bd, :sang_kt, :chieu_bd, :chieu_kt, :ngay_hieu_luc, N'Đang áp dụng')
        `, {
            replacements: { ma_ch, ma_bac_si, sang_bd, sang_kt, chieu_bd, chieu_kt, ngay_hieu_luc }
        });

        res.json({ message: "Đổi khung giờ bác sĩ thành công!" });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

/**
 * 7. XEM LỊCH LÀM VIỆC THỰC TẾ (Module E - Admin)
 */
exports.getSchedules = async (req, res) => {
    try {
        const { doctorId } = req.query;
        const schedules = await sequelize.query(`
            SELECT ngay_lam_viec, ma_phong, ca_lam 
            FROM Lich_lam_viec 
            WHERE ma_bac_si = :doctorId
            ORDER BY ngay_lam_viec DESC
        `, { replacements: { doctorId }, type: QueryTypes.SELECT });

        res.json({ items: schedules });
    } catch (error) { res.status(500).json({ message: error.message }); }
};