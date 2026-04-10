// trangchubn.js - Trang chủ bệnh nhân

document.addEventListener('DOMContentLoaded', function() {
    // Kiểm tra đăng nhập
    requireLogin();

    // Khởi tạo
    loadUserInfo();
    loadUpcomingAppointments();

    // Tải thông tin user
    async function loadUserInfo() {
        try {
            const response = await apiRequest('/auth/me');
            const userInfo = document.getElementById('userInfo');
            if (userInfo) {
                userInfo.textContent = `Xin chào, ${response.fullName || response.email}`;
            }
        } catch (error) {
            console.error('Lỗi tải thông tin user:', error);
        }
    }

    // Tải lịch hẹn sắp tới
    async function loadUpcomingAppointments() {
        try {
            const response = await apiRequest('/appointments/bookings/me');
            const appointmentsList = document.getElementById('appointmentsList');

            if (appointmentsList && response.data && response.data.length > 0) {
                appointmentsList.innerHTML = response.data.map(apt => `
                    <div class="appointment-card">
                        <h4>${apt.ten_bac_si}</h4>
                        <p>Khoa: ${apt.ten_khoa}</p>
                        <p>Thời gian: ${apt.thoi_gian_hen}</p>
                        <p>Ngày: ${apt.ngay_hen}</p>
                        <p>Trạng thái: ${apt.ten_trang_thai}</p>
                    </div>
                `).join('');
            } else if (appointmentsList) {
                appointmentsList.innerHTML = '<p>Bạn chưa có lịch hẹn nào.</p>';
            }
        } catch (error) {
            console.error('Lỗi tải lịch hẹn:', error);
        }
    }

    // Xử lý đăng xuất
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            if (confirm('Bạn có chắc muốn đăng xuất?')) {
                logout();
            }
        });
    }
});