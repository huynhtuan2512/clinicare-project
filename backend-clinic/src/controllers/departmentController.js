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
 * 1. LẤY DANH SÁCH KHOA (Patient & Admin)
 * Hỗ trợ tìm kiếm theo tên khoa
 */
exports.getAllDepartments = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { search } = req.query;

        let query = `
            SELECT k.ma_khoa, k.ten_khoa, k.ma_bac_si, bs.ho_ten_bac_si as truong_khoa
            FROM Khoa k
            LEFT JOIN Bac_si bs ON k.ma_bac_si = bs.ma_bac_si
        `;

        const request = pool.request();

        if (search) {
            query += ` WHERE k.ten_khoa LIKE @search OR bs.ho_ten_bac_si LIKE @search`;
            request.input('search', sql.NVarChar, `%${search}%`);
        }

        query += ` ORDER BY k.ten_khoa`;

        const result = await request.query(query);

        const departments = result.recordset.map(d => ({
            ma_khoa: d.ma_khoa,
            ten_khoa: d.ten_khoa,
            truong_khoa: d.truong_khoa || 'Chưa có'
        }));

        res.json(departments);
    } catch (error) {
        res.status(500).json({ message: "Lỗi lấy danh sách khoa: " + error.message });
    }
};

/**
 * 2. LẤY CHI TIẾT KHOA THEO ID
 */
exports.getDepartmentById = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { id } = req.params;

        const request = pool.request();
        request.input('id', sql.VarChar, id);

        const result = await request.query(`
            SELECT k.ma_khoa, k.ten_khoa, k.ma_bac_si, bs.ho_ten_bac_si as truong_khoa,
                   bs.chuc_danh, bs.chuyen_khoa, bs.so_nam_kinh_nghiem
            FROM Khoa k
            LEFT JOIN Bac_si bs ON k.ma_bac_si = bs.ma_bac_si
            WHERE k.ma_khoa = @id
        `);

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: "Không tìm thấy khoa!" });
        }

        const dept = result.recordset[0];
        res.json({
            ma_khoa: dept.ma_khoa,
            ten_khoa: dept.ten_khoa,
            truong_khoa: {
                ma_bac_si: dept.ma_bac_si,
                ho_ten: dept.truong_khoa,
                chuc_danh: dept.chuc_danh,
                chuyen_khoa: dept.chuyen_khoa,
                kinh_nghiem: dept.so_nam_kinh_nghiem
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Lỗi lấy thông tin khoa: " + error.message });
    }
};

/**
 * 3. GỢI Ý KHOA TỪ TRIỆU CHỨNG (Chatbot)
 */
exports.suggestDepartments = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { symptoms } = req.body;

        if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
            return res.status(400).json({ message: "Thiếu triệu chứng để gợi ý!" });
        }

        // Logic đơn giản: gợi ý khoa dựa trên từ khóa trong triệu chứng
        const symptomText = symptoms.join(' ').toLowerCase();

        let suggestedDepartments = [];

        // Gợi ý khoa Nội
        if (symptomText.includes('tim') || symptomText.includes('mạch') || symptomText.includes('huyết áp')) {
            suggestedDepartments.push('K001'); // Thay bằng mã khoa thực tế
        }

        // Gợi ý khoa Nhi
        if (symptomText.includes('trẻ em') || symptomText.includes('bé') || symptomText.includes('con')) {
            suggestedDepartments.push('K002');
        }

        // Gợi ý khoa Sản
        if (symptomText.includes('mang thai') || symptomText.includes('sinh') || symptomText.includes('phụ nữ')) {
            suggestedDepartments.push('K003');
        }

        // Nếu không có gợi ý cụ thể, trả về tất cả khoa
        if (suggestedDepartments.length === 0) {
            const request = pool.request();
            const result = await request.query(`
                SELECT TOP 5 ma_khoa, ten_khoa
                FROM Khoa
                ORDER BY ten_khoa
            `);
            suggestedDepartments = result.recordset.map(d => d.ma_khoa);
        }

        // Lấy thông tin chi tiết các khoa được gợi ý
        if (suggestedDepartments.length > 0) {
            const request = pool.request();
            const placeholders = suggestedDepartments.map((_, i) => `@dept${i}`).join(',');
            const query = `
                SELECT k.ma_khoa, k.ten_khoa, bs.ho_ten_bac_si as truong_khoa
                FROM Khoa k
                LEFT JOIN Bac_si bs ON k.ma_bac_si = bs.ma_bac_si
                WHERE k.ma_khoa IN (${placeholders})
            `;

            suggestedDepartments.forEach((dept, i) => {
                request.input(`dept${i}`, sql.VarChar, dept);
            });

            const result = await request.query(query);
            return res.json({
                suggestions: result.recordset,
                based_on_symptoms: symptoms
            });
        }

        res.json({ suggestions: [], message: "Không tìm thấy khoa phù hợp" });
    } catch (error) {
        res.status(500).json({ message: "Lỗi gợi ý khoa: " + error.message });
    }
};

/**
 * 4. TẠO KHOA MỚI (Admin)
 */
exports.createDepartment = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { ten_khoa, ma_bac_si } = req.body;

        const ma_khoa = 'K' + Date.now().toString().slice(-4);

        const request = pool.request();
        request.input('ma_khoa', sql.VarChar, ma_khoa);
        request.input('ten_khoa', sql.NVarChar, ten_khoa);
        request.input('ma_bac_si', sql.VarChar, ma_bac_si || null);

        await request.query(`
            INSERT INTO Khoa (ma_khoa, ten_khoa, ma_bac_si)
            VALUES (@ma_khoa, @ten_khoa, @ma_bac_si)
        `);

        res.status(201).json({
            message: "Tạo khoa thành công!",
            ma_khoa,
            ten_khoa
        });
    } catch (error) {
        res.status(500).json({ message: "Lỗi tạo khoa: " + error.message });
    }
};

/**
 * 5. CẬP NHẬT KHOA (Admin)
 */
exports.updateDepartment = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { id } = req.params;
        const { ten_khoa, ma_bac_si } = req.body;

        const request = pool.request();
        request.input('id', sql.VarChar, id);
        request.input('ten_khoa', sql.NVarChar, ten_khoa);
        request.input('ma_bac_si', sql.VarChar, ma_bac_si || null);

        const result = await request.query(`
            UPDATE Khoa
            SET ten_khoa = @ten_khoa, ma_bac_si = @ma_bac_si
            WHERE ma_khoa = @id
        `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ message: "Không tìm thấy khoa để cập nhật" });
        }

        res.json({ message: "Cập nhật khoa thành công!" });
    } catch (error) {
        res.status(500).json({ message: "Lỗi cập nhật khoa: " + error.message });
    }
};

/**
 * 6. XÓA KHOA (Admin)
 */
exports.deleteDepartment = async (req, res) => {
    try {
        const pool = await poolPromise;
        const { id } = req.params;

        const request = pool.request();
        request.input('id', sql.VarChar, id);

        const result = await request.query(`DELETE FROM Khoa WHERE ma_khoa = @id`);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ message: "Không tìm thấy khoa để xóa" });
        }

        res.json({ message: "Xóa khoa thành công!" });
    } catch (error) {
        res.status(500).json({ message: "Lỗi xóa khoa: " + error.message });
    }
};

/**
 * 4. XÓA KHOA (Admin)
 */
exports.deleteDepartment = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Khoa.destroy({ where: { ma_khoa: id } });
        
        if (deleted === 0) return res.status(404).json({ message: "Không tìm thấy khoa để xóa" });
        res.json({ message: "Xóa khoa thành công!" });
    } catch (error) {
        res.status(500).json({ message: "Lỗi xóa khoa: " + error.message });
    }
};