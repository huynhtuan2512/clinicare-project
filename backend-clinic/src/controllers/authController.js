const sql = require('mssql');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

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
 * 1. ĐĂNG KÝ (Tạo Tai_khoan và UserInfo trống)
 */
exports.register = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { email, password, fullName, phone } = req.body;

        // Kiểm tra email đã tồn tại
        const checkRequest = pool.request();
        checkRequest.input('email', sql.VarChar, email);
        const existingUser = await checkRequest.query('SELECT ma_tai_khoan FROM Tai_khoan WHERE email = @email');

        if (existingUser.recordset.length > 0) {
            return res.status(400).json({ message: "Email đã được sử dụng!" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const ma_tk = 'TK' + Date.now().toString().slice(-5);
        const ma_nd = 'ND' + Date.now().toString().slice(-5);

        // Tạo tài khoản
        const accountRequest = pool.request();
        accountRequest.input('ma_tk', sql.VarChar, ma_tk);
        accountRequest.input('email', sql.VarChar, email);
        accountRequest.input('mat_khau', sql.VarChar, hashedPassword);
        await accountRequest.query(`
            INSERT INTO Tai_khoan (ma_tai_khoan, email, mat_khau, ma_vai_tro)
            VALUES (@ma_tk, @email, @mat_khau, 'VT02')
        `);

        // Tạo thông tin người dùng
        const userRequest = pool.request();
        userRequest.input('ma_nd', sql.VarChar, ma_nd);
        userRequest.input('ho_ten', sql.NVarChar, fullName);
        userRequest.input('so_dien_thoai', sql.VarChar, phone || null);
        userRequest.input('ma_tk', sql.VarChar, ma_tk);
        await userRequest.query(`
            INSERT INTO Thong_tin_nguoi_dung (ma_nguoi_dung, ho_ten, so_dien_thoai, ma_tai_khoan)
            VALUES (@ma_nd, @ho_ten, @so_dien_thoai, @ma_tk)
        `);

        res.status(201).json({
            message: "Đăng ký thành công!",
            user: { id: ma_tk, fullName, role: 'VT02' }
        });
    } catch (error) {
        res.status(500).json({ message: "Lỗi đăng ký: " + error.message });
    }
};

/**
 * 2. ĐĂNG NHẬP - Kết nối CSDL để kiểm tra thông tin đăng nhập
 */
exports.login = async (req, res) => {
    try {
        // Kết nối đến SQL Server
        const pool = await poolPromise;
        const { email, password } = req.body;

        // Tạo request để thực hiện truy vấn
        const request = pool.request();
        request.input('email', sql.VarChar, email);

        // Truy vấn SQL để lấy thông tin tài khoản
        const result = await request.query(`
            SELECT tk.*, ttnd.ho_ten, vt.ten_vai_tro
            FROM Tai_khoan tk
            JOIN Thong_tin_nguoi_dung ttnd ON tk.ma_tai_khoan = ttnd.ma_tai_khoan
            JOIN Vai_tro vt ON tk.ma_vai_tro = vt.ma_vai_tro
            WHERE tk.email = @email
        `);

        // Kiểm tra xem email có tồn tại không
        if (result.recordset.length === 0) {
            return res.status(401).json({ message: "Email hoặc mật khẩu không đúng!" });
        }

        const user = result.recordset[0];

        // So sánh mật khẩu đã hash
        const isValidPassword = await bcrypt.compare(password, user.mat_khau);

        if (!isValidPassword) {
            return res.status(401).json({ message: "Email hoặc mật khẩu không đúng!" });
        }

        // Tạo JWT token
        const token = jwt.sign(
            {
                id: user.ma_tai_khoan,
                email: user.email,
                role: user.ma_vai_tro,
                fullName: user.ho_ten
            },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '24h' }
        );

        res.json({
            message: "Đăng nhập thành công!",
            token,
            user: {
                id: user.ma_tai_khoan,
                email: user.email,
                fullName: user.ho_ten,
                role: user.ten_vai_tro
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Lỗi đăng nhập: " + error.message });
    }
};

/**
 * 3. KIỂM TRA TỒN TẠI
 */
exports.checkExists = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { email, phone } = req.query;

        if (email) {
            const request = pool.request();
            request.input('email', sql.VarChar, email);
            const result = await request.query('SELECT ma_tai_khoan FROM Tai_khoan WHERE email = @email');
            return res.json({ exists: result.recordset.length > 0, field: 'email' });
        }

        if (phone) {
            const request = pool.request();
            request.input('phone', sql.VarChar, phone);
            const result = await request.query('SELECT ma_nguoi_dung FROM Thong_tin_nguoi_dung WHERE so_dien_thoai = @phone');
            return res.json({ exists: result.recordset.length > 0, field: 'phone' });
        }

        res.status(400).json({ message: "Thiếu tham số email hoặc phone!" });
    } catch (error) {
        res.status(500).json({ message: "Lỗi kiểm tra: " + error.message });
    }
};

/**
 * 4. LẤY THÔNG TIN USER HIỆN TẠI
 */
exports.getCurrentUser = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { id } = req.user;

        const request = pool.request();
        request.input('id', sql.VarChar, id);
        const result = await request.query(`
            SELECT tk.*, ttnd.*, vt.ten_vai_tro
            FROM Tai_khoan tk
            JOIN Thong_tin_nguoi_dung ttnd ON tk.ma_tai_khoan = ttnd.ma_tai_khoan
            JOIN Vai_tro vt ON tk.ma_vai_tro = vt.ma_vai_tro
            WHERE tk.ma_tai_khoan = @id
        `);

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: "Không tìm thấy người dùng!" });
        }

        const user = result.recordset[0];
        res.json({
            id: user.ma_tai_khoan,
            email: user.email,
            fullName: user.ho_ten,
            phone: user.so_dien_thoai,
            role: user.ten_vai_tro,
            profile: {
                gender: user.gioi_tinh,
                dob: user.ngay_sinh,
                address: user.dia_chi,
                cccd: user.cccd,
                height: user.chieu_cao,
                weight: user.can_nang,
                bloodType: user.nhom_mau,
                medicalHistory: user.tien_su_benh,
                allergies: user.di_ung,
                notes: user.ghi_chu
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Lỗi lấy thông tin: " + error.message });
    }
};

/**
 * 5. CẬP NHẬT THÔNG TIN USER
 */
exports.updateProfile = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { id } = req.user;
        const {
            fullName, phone, gender, dob, address, cccd,
            height, weight, bloodType, medicalHistory, allergies, notes
        } = req.body;

        const request = pool.request();
        request.input('id', sql.VarChar, id);
        request.input('ho_ten', sql.NVarChar, fullName);
        request.input('so_dien_thoai', sql.VarChar, phone);
        request.input('gioi_tinh', sql.NVarChar, gender);
        request.input('ngay_sinh', sql.Date, dob);
        request.input('dia_chi', sql.NVarChar, address);
        request.input('cccd', sql.VarChar, cccd);
        request.input('chieu_cao', sql.Float, height);
        request.input('can_nang', sql.Float, weight);
        request.input('nhom_mau', sql.VarChar, bloodType);
        request.input('tien_su_benh', sql.NVarChar, medicalHistory);
        request.input('di_ung', sql.NVarChar, allergies);
        request.input('ghi_chu', sql.NVarChar, notes);

        await request.query(`
            UPDATE Thong_tin_nguoi_dung
            SET ho_ten = @ho_ten,
                so_dien_thoai = @so_dien_thoai,
                gioi_tinh = @gioi_tinh,
                ngay_sinh = @ngay_sinh,
                dia_chi = @dia_chi,
                cccd = @cccd,
                chieu_cao = @chieu_cao,
                can_nang = @can_nang,
                nhom_mau = @nhom_mau,
                tien_su_benh = @tien_su_benh,
                di_ung = @di_ung,
                ghi_chu = @ghi_chu
            WHERE ma_tai_khoan = @id
        `);

        res.json({ message: "Cập nhật thông tin thành công!" });
    } catch (error) {
        res.status(500).json({ message: "Lỗi cập nhật: " + error.message });
    }
};

/**
 * 4. LẤY HỒ SƠ & PROFILE (GET)
 */
exports.getProfile = async (req, res) => {
    try {
        const pool = await poolPromise;
        const ma_tai_khoan = req.query.ma_tai_khoan || req.user?.id;

        if (!ma_tai_khoan) {
            return res.status(400).json({ message: "Thiếu mã tài khoản!" });
        }

        const request = pool.request();
        request.input('ma_tai_khoan', sql.VarChar, ma_tai_khoan);
        const result = await request.query(`
            SELECT ttnd.*, tk.email, vt.ten_vai_tro
            FROM Thong_tin_nguoi_dung ttnd
            JOIN Tai_khoan tk ON ttnd.ma_tai_khoan = tk.ma_tai_khoan
            JOIN Vai_tro vt ON tk.ma_vai_tro = vt.ma_vai_tro
            WHERE ttnd.ma_tai_khoan = @ma_tai_khoan
        `);

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: "Không tìm thấy hồ sơ!" });
        }

        const user = result.recordset[0];
        res.json({
            ho_ten: user.ho_ten,
            email: user.email,
            so_dien_thoai: user.so_dien_thoai,
            gioi_tinh: user.gioi_tinh,
            ngay_sinh: user.ngay_sinh,
            dia_chi: user.dia_chi,
            cccd: user.cccd,
            chieu_cao: user.chieu_cao,
            can_nang: user.can_nang,
            nhom_mau: user.nhom_mau,
            tien_su_benh: user.tien_su_benh,
            di_ung: user.di_ung,
            ghi_chu: user.ghi_chu,
            ten_vai_tro: user.ten_vai_tro
        });
    } catch (error) {
        res.status(500).json({ message: "Lỗi lấy hồ sơ: " + error.message });
    }
};

/**
 * 5. CẬP NHẬT HỒ SƠ (PUT)
 */
exports.updateProfile = async (req, res) => {
    try {
        const pool = await poolPromise;
        const ma_tai_khoan = req.query.ma_tai_khoan || req.user?.id;

        if (!ma_tai_khoan) {
            return res.status(400).json({ message: "Thiếu mã tài khoản!" });
        }

        const { ho_ten, so_dien_thoai, gioi_tinh, ngay_sinh, dia_chi, cccd,
                chieu_cao, can_nang, nhom_mau, tien_su_benh, di_ung, ghi_chu } = req.body;

        const request = pool.request();
        request.input('ma_tai_khoan', sql.VarChar, ma_tai_khoan);
        request.input('ho_ten', sql.NVarChar, ho_ten);
        request.input('so_dien_thoai', sql.VarChar, so_dien_thoai);
        request.input('gioi_tinh', sql.NVarChar, gioi_tinh);
        request.input('ngay_sinh', sql.Date, ngay_sinh ? new Date(ngay_sinh) : null);
        request.input('dia_chi', sql.NVarChar, dia_chi);
        request.input('cccd', sql.VarChar, cccd);
        request.input('chieu_cao', sql.Float, chieu_cao ? parseFloat(chieu_cao) : null);
        request.input('can_nang', sql.Float, can_nang ? parseFloat(can_nang) : null);
        request.input('nhom_mau', sql.NVarChar, nhom_mau);
        request.input('tien_su_benh', sql.NVarChar, tien_su_benh);
        request.input('di_ung', sql.NVarChar, di_ung);
        request.input('ghi_chu', sql.NVarChar, ghi_chu);

        await request.query(`
            UPDATE Thong_tin_nguoi_dung SET
                ho_ten = @ho_ten,
                so_dien_thoai = @so_dien_thoai,
                gioi_tinh = @gioi_tinh,
                ngay_sinh = @ngay_sinh,
                dia_chi = @dia_chi,
                cccd = @cccd,
                chieu_cao = @chieu_cao,
                can_nang = @can_nang,
                nhom_mau = @nhom_mau,
                tien_su_benh = @tien_su_benh,
                di_ung = @di_ung,
                ghi_chu = @ghi_chu
            WHERE ma_tai_khoan = @ma_tai_khoan
        `);

        res.json({ message: "Cập nhật thông tin thành công!" });
    } catch (error) {
        res.status(500).json({ message: "Lỗi cập nhật: " + error.message });
    }
};

/**
 * 6. ĐĂNG XUẤT
 */
exports.logout = async (req, res) => {
    res.status(200).json({ message: "Đăng xuất thành công!" });
};