        function showCancelModal() {
            document.getElementById('cancelModal').classList.add('show');
        }
        function hideCancelModal() {
            document.getElementById('cancelModal').classList.remove('show');
        }
        function confirmCancel() {
            // Mark LH001 as cancelled in sessionStorage so quanlylichhenadmin knows
            sessionStorage.setItem('cancelledAppointment', 'LH001');

            // Update badges on this page before leaving
            document.querySelectorAll('.status-badge').forEach(function(b) {
                b.className = 'status-badge status-cancelled';
                b.textContent = 'Đã hủy';
            });

            window.location.href = 'quanlylichhenadmin.html';
        }
        // Close modal when clicking overlay background
        document.getElementById('cancelModal').addEventListener('click', function(e) {
            if (e.target === this) hideCancelModal();
        });
        document.addEventListener('DOMContentLoaded', function() {
    // 1. Lấy trạng thái từ sessionStorage
    const currentStatus = sessionStorage.getItem('currentViewStatus');
    
    if (currentStatus === 'Đã hủy' || currentStatus === 'Đã khám xong') {
        // 2. Ẩn các nút Chỉnh sửa và Hủy lịch
        const btnEdit = document.querySelector('.btn-primary');
        const btnCancel = document.querySelector('.btn-danger');
        if (btnEdit) btnEdit.style.display = 'none';
        if (btnCancel) btnCancel.style.display = 'none';
        
        // 3. Cập nhật Badge (khung màu và chữ)
        const detailBadge = document.querySelector('.card-header .status-badge');
        if (detailBadge) {
            detailBadge.textContent = currentStatus;
            detailBadge.classList.remove('status-confirmed', 'status-cancelled', 'status-completed');
            
            if (currentStatus === 'Đã hủy') {
                detailBadge.classList.add('status-cancelled');
            } else if (currentStatus === 'Đã khám xong') {
                detailBadge.classList.add('status-completed');
            }
        }

        // 4. Cập nhật nội dung hộp cảnh báo (Alert)
        const alertTitle = document.querySelector('.alert-title');
        const alertText = document.querySelector('.alert-text');
        
        if (alertTitle && alertText) {
            if (currentStatus === 'Đã hủy') {
                alertTitle.textContent = "Thông tin hủy lịch";
                alertText.textContent = "Lịch hẹn này đã hủy. Mọi thao tác chỉnh sửa hoặc thay đổi trạng thái đều bị khóa để đảm bảo tính toàn vẹn của dữ liệu.";
            } else if (currentStatus === 'Đã khám xong') {
                alertTitle.textContent = "Hoàn tất khám bệnh";
                alertText.textContent = "Lịch hẹn này bệnh nhân đã khám xong. Hồ sơ đã được lưu vào lịch sử khám bệnh của hệ thống.";
            }
        }
    }
});
