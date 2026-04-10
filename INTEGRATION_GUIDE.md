# HƯỚNG DẪN CHẠY PROJECT CLINICARE

## 🎯 Tổng quan tích hợp
Project đã được tích hợp hoàn chỉnh giữa **Backend API** (Node.js + SQL Server) và **Frontend** (HTML/CSS/JS).

## 📋 Các file đã tích hợp

### 🔐 Authentication (Đăng nhập)
- **File:** `dangnhap.js`
- **API:** `POST /api/auth/login`
- **Tính năng:**
  - Validation email/password
  - Gọi API backend để xác thực
  - Lưu JWT token vào localStorage
  - Chuyển hướng theo role (Admin/Patient)

### 🏥 Patient Features (Bệnh nhân)

#### 1. Trang chủ (`trangchubn.js`)
- **API:** `GET /api/appointments/bookings/me`
- **Tính năng:** Hiển thị lịch hẹn cá nhân

#### 2. Đặt lịch (`datlich2.js`)
- **APIs:**
  - `POST /api/appointments/symptoms` - Gợi ý khoa từ triệu chứng
  - `GET /api/departments` - Danh sách khoa
  - `GET /api/doctors?department_id=` - Bác sĩ theo khoa
  - `GET /api/doctors/{id}/slots` - Khung giờ khám
  - `POST /api/appointments/bookings` - Đặt lịch

### 👨‍💼 Admin Features (Quản trị viên)

#### 1. Dashboard (`dashboardAdmin.js`)
- **APIs:**
  - `GET /api/admin/stats/summary` - Thống kê tổng quan
  - `GET /api/appointments/admin/bookings?limit=5` - Lịch hẹn gần đây

#### 2. Quản lý khoa & bác sĩ (`khoavabacsi_new.js`)
- **APIs:**
  - `GET /api/departments` - Danh sách khoa
  - `POST/PUT/DELETE /api/departments` - CRUD khoa
  - `GET /api/doctors?department_id=` - Bác sĩ theo khoa
  - `POST/PUT/DELETE /api/doctors` - CRUD bác sĩ

#### 3. Quản lý lịch hẹn (`quanlylichhenadmin.js`)
- **APIs:**
  - `GET /api/appointments/admin/bookings` - Danh sách lịch hẹn
  - `GET /api/appointments/admin/bookings/{id}` - Chi tiết lịch hẹn
  - `PUT /api/appointments/admin/bookings/{id}` - Cập nhật trạng thái

## 🚀 Hướng dẫn chạy

### Bước 1: Khởi động SQL Server
```bash
# Mở SQL Server Management Studio
# Kết nối tới database server
# Chạy file: backend-clinic/database/CLINICARE_GROUP2.sql
```

### Bước 2: Cấu hình môi trường
```bash
# File: backend-clinic/.env
PORT=5000
DB_HOST=127.0.0.1
DB_NAME=CLINICARE_GROUP2
DB_USER=clinicare_admin
DB_PASS=123
JWT_SECRET=ChuoiBiMatClinicare
```

### Bước 3: Chạy Backend
```bash
cd backend-clinic
npm install
npm run dev
# Server chạy tại: http://localhost:5000
```

### Bước 4: Mở Frontend
```bash
# Mở file HTML trong trình duyệt hoặc dùng server tĩnh
# Ví dụ: frontend-clinic/dangnhap.html
```

## 🔑 Tài khoản test

### Admin
- **Email:** admin@clinicare.vn
- **Password:** admin123

### Patient
- **Email:** patient@clinicare.vn
- **Password:** patient123

## 📊 API Endpoints chính

| Method | Endpoint | Mô tả |
|--------|----------|--------|
| POST | `/api/auth/login` | Đăng nhập |
| GET | `/api/departments` | Danh sách khoa |
| GET | `/api/doctors` | Danh sách bác sĩ |
| POST | `/api/appointments/bookings` | Đặt lịch |
| GET | `/api/admin/stats/summary` | Thống kê admin |

## 🛠️ Troubleshooting

### Lỗi kết nối SQL Server
```
❌ ConnectionError: Failed to connect to 127.0.0.1:1433
✅ Giải pháp:
- Kiểm tra SQL Server đã chạy
- Kiểm tra thông tin DB_HOST, DB_USER, DB_PASS trong .env
- Kiểm tra firewall cho phép port 1433
```

### Lỗi API 401 Unauthorized
```
❌ {"message": "No token provided"}
✅ Giải pháp:
- Đăng nhập lại để lấy token mới
- Kiểm tra token trong localStorage
```

### Frontend không load được
```
✅ Giải pháp:
- Mở file HTML trực tiếp trong trình duyệt
- Hoặc dùng server tĩnh: npx serve frontend-clinic
- Đảm bảo backend đang chạy tại port 5000
```

## 🎉 Kết quả tích hợp

✅ **Authentication:** JWT token-based login  
✅ **Patient Portal:** Đặt lịch, xem lịch hẹn cá nhân  
✅ **Admin Panel:** Quản lý khoa/bác sĩ, lịch hẹn  
✅ **API Integration:** Tất cả frontend gọi backend API  
✅ **Security:** Role-based access control  
✅ **Database:** SQL Server với parameterized queries  

**Project đã sẵn sàng để sử dụng! 🚀**</content>
<parameter name="filePath">d:\Downloads\CLINICARE_WEB-20260410T110544Z-3-001\CLINICARE_WEB\INTEGRATION_GUIDE.md