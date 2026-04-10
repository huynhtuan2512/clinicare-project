# CLINICARE API Documentation

## Tổng quan
Hệ thống API cho phòng khám CLINICARE sử dụng Node.js + SQL Server với authentication JWT.

## 🔐 Cách đăng nhập hoạt động

### 1. **Kết nối CSDL**
```javascript
// Trong authController.js - thiết lập kết nối SQL Server
const config = {
    user: process.env.DB_USER,      // clinicare_admin
    password: process.env.DB_PASS,  // 123
    server: '127.0.0.1',
    port: 1433,
    database: process.env.DB_NAME,  // CLINICARE_GROUP2
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};
let poolPromise = sql.connect(config);
```

### 2. **Quy trình đăng nhập**
```
Frontend gửi email + password
    ↓
API nhận request tại /api/auth/login
    ↓
Kết nối SQL Server qua poolPromise
    ↓
Truy vấn: SELECT * FROM Tai_khoan WHERE email = @email
    ↓
JOIN với Thong_tin_nguoi_dung và Vai_tro
    ↓
bcrypt.compare(password, hashed_password)
    ↓
Tạo JWT token nếu thành công
    ↓
Trả về token + thông tin user
```

### 3. **SQL Query trong đăng nhập**
```sql
SELECT tk.*, ttnd.ho_ten, vt.ten_vai_tro
FROM Tai_khoan tk
JOIN Thong_tin_nguoi_dung ttnd ON tk.ma_tai_khoan = ttnd.ma_tai_khoan
JOIN Vai_tro vt ON tk.ma_vai_tro = vt.ma_vai_tro
WHERE tk.email = @email
```

## Authentication
Tất cả API đều yêu cầu JWT token trong header: `Authorization: Bearer <token>`

### Endpoints

#### 🔐 Authentication & Authorization
```
POST /api/auth/register          # Đăng ký (Patient)
POST /api/auth/login             # Đăng nhập (Patient/Admin)
GET  /api/auth/check-exists      # Kiểm tra email/phone tồn tại
GET  /api/auth/me               # Lấy thông tin user hiện tại (Auth required)
PUT  /api/auth/profile          # Cập nhật profile (Auth required)
```

#### 🏥 Patient APIs
```
POST /api/appointments/symptoms              # Nhập triệu chứng
GET  /api/departments/suggest               # Gợi ý khoa từ triệu chứng
GET  /api/departments                       # Danh sách khoa + tìm kiếm
GET  /api/doctors?department_id=            # Danh sách bác sĩ theo khoa
GET  /api/appointments/available-slots      # Khung giờ có thể đặt
POST /api/appointments/bookings             # Đặt lịch khám (Patient)
GET  /api/appointments/bookings/me          # Lịch khám cá nhân (Patient)
GET  /api/doctors/{id}                      # Chi tiết bác sĩ
GET  /api/departments/{id}                  # Chi tiết khoa
PATCH /api/appointments/bookings/{id}/cancel # Hủy lịch hẹn (Patient)
```

#### 👨‍💼 Admin APIs
```
# Quản lý khoa
GET  /api/departments                       # Danh sách khoa
POST /api/departments                       # Tạo khoa (Admin)
PUT  /api/departments/{id}                  # Cập nhật khoa (Admin)
DELETE /api/departments/{id}                # Xóa khoa (Admin)

# Quản lý bác sĩ
GET  /api/doctors                           # Danh sách bác sĩ
GET  /api/doctors/{id}                      # Chi tiết bác sĩ
GET  /api/doctors/{id}/slots                # Khung giờ của bác sĩ
POST /api/doctors                           # Tạo bác sĩ (Admin)
PUT  /api/doctors/{id}                      # Cập nhật bác sĩ (Admin)
DELETE /api/doctors/{id}                    # Xóa bác sĩ (Admin)

# Quản lý lịch hẹn
GET  /api/appointments/admin/bookings       # Danh sách lịch hẹn (Admin)
PUT  /api/appointments/admin/bookings/{id}  # Cập nhật trạng thái (Admin)
```

## Response Format
```json
{
  "message": "Thành công",
  "data": { ... },
  "totalItems": 100,
  "page": 1,
  "pageSize": 10
}
```

## Error Format
```json
{
  "message": "Lỗi message",
  "error": "Chi tiết lỗi (dev mode)"
}
```

## Status Codes
- `200` - Thành công
- `201` - Tạo thành công
- `400` - Dữ liệu không hợp lệ
- `401` - Chưa xác thực
- `403` - Không có quyền
- `404` - Không tìm thấy
- `500` - Lỗi server

## Environment Variables
```
DB_USER=your_db_user
DB_PASS=your_db_password
DB_NAME=CLINICARE_GROUP2
JWT_SECRET=your_jwt_secret
PORT=5000
FRONTEND_URL=http://localhost:3000
```