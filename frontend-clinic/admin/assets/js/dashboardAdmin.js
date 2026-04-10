// dashboardAdmin.js - Dashboard Admin với API backend

document.addEventListener('DOMContentLoaded', function() {
    // Kiểm tra quyền admin
    requireAdmin();

    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            document.querySelector('.nav-item.active').classList.remove('active');
            this.classList.add('active');
        });
    });

    // Khởi tạo dashboard
    loadDashboardStats();
    loadRecentAppointments();

    // Tải thống kê dashboard
    async function loadDashboardStats() {
        try {
            const response = await apiRequest('/admin/stats/summary');

            // Cập nhật các số liệu
            document.getElementById('totalAppointments').textContent = response.totalAppointments || 0;
            document.getElementById('totalDoctors').textContent = response.totalDoctors || 0;
            document.getElementById('totalPatients').textContent = response.totalPatients || 0;
            document.getElementById('todayAppointments').textContent = response.todayAppointments || 0;

        } catch (error) {
            console.error('Lỗi tải thống kê:', error);
            // Hiển thị dữ liệu mẫu nếu API lỗi
            showMockData();
        }
    }

    // Tải lịch hẹn gần đây
    async function loadRecentAppointments() {
        try {
            const response = await apiRequest('/appointments/admin/bookings?limit=5');
            const recentList = document.getElementById('recentAppointments');

            if (recentList && response.data && response.data.length > 0) {
                recentList.innerHTML = response.data.map(apt => `
                    <div class="appointment-item">
                        <div class="patient-name">${apt.ten_benh_nhan || 'N/A'}</div>
                        <div class="doctor-name">${apt.ten_bac_si || 'N/A'}</div>
                        <div class="appointment-time">${apt.thoi_gian_hen} - ${apt.ngay_hen}</div>
                        <div class="status ${apt.ma_trang_thai === 'TT01' ? 'pending' : 'confirmed'}">
                            ${apt.ten_trang_thai}
                        </div>
                    </div>
                `).join('');
            }
        } catch (error) {
            console.error('Lỗi tải lịch hẹn gần đây:', error);
        }
    }

    // Dữ liệu mẫu khi API chưa sẵn sàng
    function showMockData() {
        document.getElementById('totalAppointments').textContent = '25';
        document.getElementById('totalDoctors').textContent = '8';
        document.getElementById('totalPatients').textContent = '156';
        document.getElementById('todayAppointments').textContent = '5';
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