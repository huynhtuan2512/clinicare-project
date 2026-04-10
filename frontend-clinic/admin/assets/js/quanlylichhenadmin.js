// quanlylichhenadmin.js - Quản lý lịch hẹn admin với API backend

document.addEventListener('DOMContentLoaded', function() {
    // Kiểm tra quyền admin
    requireAdmin();

    // Biến global
    let currentPage = 1;
    let pageSize = 10;
    let totalItems = 0;

    // Khởi tạo
    loadAppointments();
    setupEventListeners();

    // Tải danh sách lịch hẹn
    async function loadAppointments(page = 1) {
        try {
            currentPage = page;
            const response = await apiRequest(`/appointments/admin/bookings?page=${page}&limit=${pageSize}`);

            renderAppointments(response.data || []);
            updatePagination(response.totalItems || 0, response.totalPages || 1);
        } catch (error) {
            console.error('Lỗi tải danh sách lịch hẹn:', error);
            showMockAppointments();
        }
    }

    // Render danh sách lịch hẹn
    function renderAppointments(appointments) {
        const tbody = document.querySelector('#appointmentsTableBody');
        if (!tbody) return;

        tbody.innerHTML = appointments.map((apt, index) => `
            <tr data-id="${apt.ma_lich_hen}">
                <td>${(currentPage - 1) * pageSize + index + 1}</td>
                <td class="patient-name">${apt.ten_benh_nhan || 'N/A'}</td>
                <td>${apt.ten_bac_si || 'N/A'}</td>
                <td>${apt.ten_khoa || 'N/A'}</td>
                <td>${formatDate(apt.ngay_hen)}</td>
                <td>${apt.thoi_gian_hen}</td>
                <td>
                    <span class="status-badge status-${getStatusClass(apt.ma_trang_thai)}">
                        ${apt.ten_trang_thai || 'N/A'}
                    </span>
                </td>
                <td class="appointment-actions">
                    <button class="action-btn view-btn" onclick="viewAppointment('${apt.ma_lich_hen}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="action-btn edit-btn" onclick="editAppointmentStatus('${apt.ma_lich_hen}', '${apt.ma_trang_thai}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn cancel-btn" onclick="cancelAppointment('${apt.ma_lich_hen}')">
                        <i class="fas fa-times"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    // Format date từ yyyy-mm-dd thành dd/mm/yyyy
    function formatDate(dateStr) {
        if (!dateStr) return 'N/A';
        const parts = dateStr.split('-');
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    // Lấy class CSS cho trạng thái
    function getStatusClass(statusCode) {
        const statusMap = {
            'TT01': 'pending',
            'TT02': 'confirmed',
            'TT03': 'completed',
            'TT04': 'cancelled'
        };
        return statusMap[statusCode] || 'pending';
    }

    // Cập nhật phân trang
    function updatePagination(total, totalPages) {
        totalItems = total;
        const paginationInfo = document.getElementById('paginationInfo');
        if (paginationInfo) {
            const start = (currentPage - 1) * pageSize + 1;
            const end = Math.min(currentPage * pageSize, total);
            paginationInfo.innerHTML = `
                <span>Hiển thị ${start}-${end} của ${total} kết quả</span>
                <div class="pagination-controls">
                    <button class="page-btn" onclick="changePage(${currentPage - 1})" ${currentPage <= 1 ? 'disabled' : ''}>
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    <span>Trang ${currentPage} / ${totalPages}</span>
                    <button class="page-btn" onclick="changePage(${currentPage + 1})" ${currentPage >= totalPages ? 'disabled' : ''}>
                        <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            `;
        }
    }

    // Đổi trang
    window.changePage = function(page) {
        if (page < 1 || page > Math.ceil(totalItems / pageSize)) return;
        loadAppointments(page);
    };

    // Xem chi tiết lịch hẹn
    window.viewAppointment = async function(appointmentId) {
        try {
            const response = await apiRequest(`/appointments/admin/bookings/${appointmentId}`);
            const apt = response.data;

            // Hiển thị modal chi tiết
            showAppointmentModal(apt);
        } catch (error) {
            alert('Lỗi tải chi tiết lịch hẹn: ' + error.message);
        }
    };

    // Cập nhật trạng thái lịch hẹn
    window.editAppointmentStatus = async function(appointmentId, currentStatus) {
        const statusOptions = {
            'TT01': 'Chờ xác nhận',
            'TT02': 'Đã xác nhận',
            'TT03': 'Hoàn thành',
            'TT04': 'Đã hủy'
        };

        const statusKeys = Object.keys(statusOptions);
        const currentIndex = statusKeys.indexOf(currentStatus);

        // Tạo select options
        let optionsHtml = '';
        statusKeys.forEach((key, index) => {
            optionsHtml += `<option value="${key}" ${index === currentIndex ? 'selected' : ''}>${statusOptions[key]}</option>`;
        });

        const newStatus = prompt(`Chọn trạng thái mới:
TT01: Chờ xác nhận
TT02: Đã xác nhận
TT03: Hoàn thành
TT04: Đã hủy

Trạng thái hiện tại: ${statusOptions[currentStatus] || 'N/A'}

Nhập mã trạng thái mới:`, currentStatus);

        if (!newStatus || newStatus === currentStatus) return;

        try {
            await apiRequest(`/appointments/admin/bookings/${appointmentId}`, {
                method: 'PUT',
                body: JSON.stringify({ ma_trang_thai: newStatus })
            });

            loadAppointments(currentPage);
            alert('Cập nhật trạng thái thành công!');
        } catch (error) {
            alert('Lỗi cập nhật trạng thái: ' + error.message);
        }
    };

    // Hủy lịch hẹn
    window.cancelAppointment = async function(appointmentId) {
        if (!confirm('Bạn có chắc muốn hủy lịch hẹn này?')) return;

        try {
            await apiRequest(`/appointments/admin/bookings/${appointmentId}`, {
                method: 'PUT',
                body: JSON.stringify({ ma_trang_thai: 'TT04' }) // TT04 = Đã hủy
            });

            loadAppointments(currentPage);
            alert('Hủy lịch hẹn thành công!');
        } catch (error) {
            alert('Lỗi hủy lịch hẹn: ' + error.message);
        }
    };

    // Hiển thị modal chi tiết
    function showAppointmentModal(appointment) {
        const modal = document.getElementById('appointmentModal');
        const content = document.getElementById('appointmentDetails');

        if (!modal || !content) return;

        content.innerHTML = `
            <div class="detail-group">
                <h3>Thông tin lịch hẹn</h3>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Mã lịch hẹn:</label>
                        <span>${appointment.ma_lich_hen}</span>
                    </div>
                    <div class="detail-item">
                        <label>Ngày hẹn:</label>
                        <span>${formatDate(appointment.ngay_hen)}</span>
                    </div>
                    <div class="detail-item">
                        <label>Thời gian:</label>
                        <span>${appointment.thoi_gian_hen}</span>
                    </div>
                    <div class="detail-item">
                        <label>Trạng thái:</label>
                        <span class="status-badge status-${getStatusClass(appointment.ma_trang_thai)}">${appointment.ten_trang_thai}</span>
                    </div>
                </div>
            </div>

            <div class="detail-group">
                <h3>Thông tin bệnh nhân</h3>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Tên bệnh nhân:</label>
                        <span>${appointment.ten_benh_nhan || 'N/A'}</span>
                    </div>
                    <div class="detail-item">
                        <label>Email:</label>
                        <span>${appointment.email || 'N/A'}</span>
                    </div>
                    <div class="detail-item">
                        <label>Số điện thoại:</label>
                        <span>${appointment.so_dien_thoai || 'N/A'}</span>
                    </div>
                </div>
            </div>

            <div class="detail-group">
                <h3>Thông tin bác sĩ</h3>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Tên bác sĩ:</label>
                        <span>${appointment.ten_bac_si || 'N/A'}</span>
                    </div>
                    <div class="detail-item">
                        <label>Khoa:</label>
                        <span>${appointment.ten_khoa || 'N/A'}</span>
                    </div>
                </div>
            </div>

            <div class="detail-group">
                <h3>Thông tin khám bệnh</h3>
                <div class="detail-item full-width">
                    <label>Triệu chứng:</label>
                    <p>${appointment.trieu_chung || 'N/A'}</p>
                </div>
                <div class="detail-item full-width">
                    <label>Ghi chú:</label>
                    <p>${appointment.ghi_chu || 'Không có ghi chú'}</p>
                </div>
            </div>
        `;

        modal.style.display = 'block';
    }

    // Setup event listeners
    function setupEventListeners() {
        // Close modal
        const closeBtn = document.querySelector('.close-modal');
        if (closeBtn) {
            closeBtn.addEventListener('click', function() {
                document.getElementById('appointmentModal').style.display = 'none';
            });
        }

        // Click outside modal
        window.addEventListener('click', function(e) {
            const modal = document.getElementById('appointmentModal');
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });

        // Search
        const searchBtn = document.getElementById('searchBtn');
        if (searchBtn) {
            searchBtn.addEventListener('click', function() {
                searchAppointments();
            });
        }

        // Enter key for search
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    searchAppointments();
                }
            });
        }
    }

    // Tìm kiếm lịch hẹn
    async function searchAppointments() {
        const searchInput = document.getElementById('searchInput');
        const searchTerm = searchInput ? searchInput.value.trim() : '';

        try {
            let url = `/appointments/admin/bookings?page=1&limit=${pageSize}`;
            if (searchTerm) {
                url += `&search=${encodeURIComponent(searchTerm)}`;
            }

            const response = await apiRequest(url);
            currentPage = 1;
            renderAppointments(response.data || []);
            updatePagination(response.totalItems || 0, response.totalPages || 1);
        } catch (error) {
            console.error('Lỗi tìm kiếm:', error);
        }
    }

    // Dữ liệu mẫu khi API chưa sẵn sàng
    function showMockAppointments() {
        const mockData = [
            {
                ma_lich_hen: 'LH001',
                ten_benh_nhan: 'Nguyễn Văn A',
                ten_bac_si: 'BS. Trần Thị Mai',
                ten_khoa: 'Khoa Nội',
                ngay_hen: '2024-01-15',
                thoi_gian_hen: '09:00',
                ma_trang_thai: 'TT01',
                ten_trang_thai: 'Chờ xác nhận',
                trieu_chung: 'Đau đầu, chóng mặt',
                email: 'nguyenvana@email.com',
                so_dien_thoai: '0901234567'
            },
            {
                ma_lich_hen: 'LH002',
                ten_benh_nhan: 'Trần Thị B',
                ten_bac_si: 'BS. Lê Hoàng Phúc',
                ten_khoa: 'Khoa Nội',
                ngay_hen: '2024-01-16',
                thoi_gian_hen: '14:00',
                ma_trang_thai: 'TT02',
                ten_trang_thai: 'Đã xác nhận',
                trieu_chung: 'Đau bụng',
                email: 'tranthib@email.com',
                so_dien_thoai: '0901234568'
            }
        ];
        renderAppointments(mockData);
        updatePagination(25, 3);
    }
});
                    </button>
                    <button class="action-btn edit-btn" onclick="editAppointmentStatus('${apt.ma_lich_hen}', '${apt.ma_trang_thai}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn cancel-btn" onclick="cancelAppointment('${apt.ma_lich_hen}')">
                        <i class="fas fa-times"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    // Format date từ yyyy-mm-dd thành dd/mm/yyyy
    function formatDate(dateStr) {
        if (!dateStr) return 'N/A';
        const parts = dateStr.split('-');
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    // Lấy class CSS cho trạng thái
    function getStatusClass(statusCode) {
        const statusMap = {
            'TT01': 'pending',
            'TT02': 'confirmed',
            'TT03': 'completed',
            'TT04': 'cancelled'
        };
        return statusMap[statusCode] || 'pending';
    }

    // Cập nhật phân trang
    function updatePagination(total, totalPages) {
        totalItems = total;
        const paginationInfo = document.getElementById('paginationInfo');
        if (paginationInfo) {
            const start = (currentPage - 1) * pageSize + 1;
            const end = Math.min(currentPage * pageSize, total);
            paginationInfo.innerHTML = `
                <span>Hiển thị ${start}-${end} của ${total} kết quả</span>
                <div class="pagination-controls">
                    <button class="page-btn" onclick="changePage(${currentPage - 1})" ${currentPage <= 1 ? 'disabled' : ''}>
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    <span>Trang ${currentPage} / ${totalPages}</span>
                    <button class="page-btn" onclick="changePage(${currentPage + 1})" ${currentPage >= totalPages ? 'disabled' : ''}>
                        <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            `;
        }
    }

    // Đổi trang
    window.changePage = function(page) {
        if (page < 1 || page > Math.ceil(totalItems / pageSize)) return;
        loadAppointments(page);
    };

    // Xem chi tiết lịch hẹn
    window.viewAppointment = async function(appointmentId) {
        try {
            const response = await apiRequest(`/appointments/admin/bookings/${appointmentId}`);
            const apt = response.data;

            // Hiển thị modal chi tiết
            showAppointmentModal(apt);
        } catch (error) {
            alert('Lỗi tải chi tiết lịch hẹn: ' + error.message);
        }
    };

    // Cập nhật trạng thái lịch hẹn
    window.editAppointmentStatus = async function(appointmentId, currentStatus) {
        const statusOptions = {
            'TT01': 'Chờ xác nhận',
            'TT02': 'Đã xác nhận',
            'TT03': 'Hoàn thành',
            'TT04': 'Đã hủy'
        };

        const statusKeys = Object.keys(statusOptions);
        const currentIndex = statusKeys.indexOf(currentStatus);

        // Tạo select options
        let optionsHtml = '';
        statusKeys.forEach((key, index) => {
            optionsHtml += `<option value="${key}" ${index === currentIndex ? 'selected' : ''}>${statusOptions[key]}</option>`;
        });

        const newStatus = prompt(`Chọn trạng thái mới:
TT01: Chờ xác nhận
TT02: Đã xác nhận
TT03: Hoàn thành
TT04: Đã hủy

Trạng thái hiện tại: ${statusOptions[currentStatus] || 'N/A'}

Nhập mã trạng thái mới:`, currentStatus);

        if (!newStatus || newStatus === currentStatus) return;

        try {
            await apiRequest(`/appointments/admin/bookings/${appointmentId}`, {
                method: 'PUT',
                body: JSON.stringify({ ma_trang_thai: newStatus })
            });

            loadAppointments(currentPage);
            alert('Cập nhật trạng thái thành công!');
        } catch (error) {
            alert('Lỗi cập nhật trạng thái: ' + error.message);
        }
    };

    // Hủy lịch hẹn
    window.cancelAppointment = async function(appointmentId) {
        if (!confirm('Bạn có chắc muốn hủy lịch hẹn này?')) return;

        try {
            await apiRequest(`/appointments/admin/bookings/${appointmentId}`, {
                method: 'PUT',
                body: JSON.stringify({ ma_trang_thai: 'TT04' }) // TT04 = Đã hủy
            });

            loadAppointments(currentPage);
            alert('Hủy lịch hẹn thành công!');
        } catch (error) {
            alert('Lỗi hủy lịch hẹn: ' + error.message);
        }
    };

    // Hiển thị modal chi tiết
    function showAppointmentModal(appointment) {
        const modal = document.getElementById('appointmentModal');
        const content = document.getElementById('appointmentDetails');

        if (!modal || !content) return;

        content.innerHTML = `
            <div class="detail-group">
                <h3>Thông tin lịch hẹn</h3>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Mã lịch hẹn:</label>
                        <span>${appointment.ma_lich_hen}</span>
                    </div>
                    <div class="detail-item">
                        <label>Ngày hẹn:</label>
                        <span>${formatDate(appointment.ngay_hen)}</span>
                    </div>
                    <div class="detail-item">
                        <label>Thời gian:</label>
                        <span>${appointment.thoi_gian_hen}</span>
                    </div>
                    <div class="detail-item">
                        <label>Trạng thái:</label>
                        <span class="status-badge status-${getStatusClass(appointment.ma_trang_thai)}">${appointment.ten_trang_thai}</span>
                    </div>
                </div>
            </div>

            <div class="detail-group">
                <h3>Thông tin bệnh nhân</h3>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Tên bệnh nhân:</label>
                        <span>${appointment.ten_benh_nhan || 'N/A'}</span>
                    </div>
                    <div class="detail-item">
                        <label>Email:</label>
                        <span>${appointment.email || 'N/A'}</span>
                    </div>
                    <div class="detail-item">
                        <label>Số điện thoại:</label>
                        <span>${appointment.so_dien_thoai || 'N/A'}</span>
                    </div>
                </div>
            </div>

            <div class="detail-group">
                <h3>Thông tin bác sĩ</h3>
                <div class="detail-grid">
                    <div class="detail-item">
                        <label>Tên bác sĩ:</label>
                        <span>${appointment.ten_bac_si || 'N/A'}</span>
                    </div>
                    <div class="detail-item">
                        <label>Khoa:</label>
                        <span>${appointment.ten_khoa || 'N/A'}</span>
                    </div>
                </div>
            </div>

            <div class="detail-group">
                <h3>Thông tin khám bệnh</h3>
                <div class="detail-item full-width">
                    <label>Triệu chứng:</label>
                    <p>${appointment.trieu_chung || 'N/A'}</p>
                </div>
                <div class="detail-item full-width">
                    <label>Ghi chú:</label>
                    <p>${appointment.ghi_chu || 'Không có ghi chú'}</p>
                </div>
            </div>
        `;

        modal.style.display = 'block';
    }

    // Setup event listeners
    function setupEventListeners() {
        // Close modal
        const closeBtn = document.querySelector('.close-modal');
        if (closeBtn) {
            closeBtn.addEventListener('click', function() {
                document.getElementById('appointmentModal').style.display = 'none';
            });
        }

        // Click outside modal
        window.addEventListener('click', function(e) {
            const modal = document.getElementById('appointmentModal');
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });

        // Search
        const searchBtn = document.getElementById('searchBtn');
        if (searchBtn) {
            searchBtn.addEventListener('click', function() {
                searchAppointments();
            });
        }

        // Enter key for search
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    searchAppointments();
                }
            });
        }
    }

    // Tìm kiếm lịch hẹn
    async function searchAppointments() {
        const searchInput = document.getElementById('searchInput');
        const searchTerm = searchInput ? searchInput.value.trim() : '';

        try {
            let url = `/appointments/admin/bookings?page=1&limit=${pageSize}`;
            if (searchTerm) {
                url += `&search=${encodeURIComponent(searchTerm)}`;
            }

            const response = await apiRequest(url);
            currentPage = 1;
            renderAppointments(response.data || []);
            updatePagination(response.totalItems || 0, response.totalPages || 1);
        } catch (error) {
            console.error('Lỗi tìm kiếm:', error);
        }
    }

    // Dữ liệu mẫu khi API chưa sẵn sàng
    function showMockAppointments() {
        const mockData = [
            {
                ma_lich_hen: 'LH001',
                ten_benh_nhan: 'Nguyễn Văn A',
                ten_bac_si: 'BS. Trần Thị Mai',
                ten_khoa: 'Khoa Nội',
                ngay_hen: '2024-01-15',
                thoi_gian_hen: '09:00',
                ma_trang_thai: 'TT01',
                ten_trang_thai: 'Chờ xác nhận',
                trieu_chung: 'Đau đầu, chóng mặt',
                email: 'nguyenvana@email.com',
                so_dien_thoai: '0901234567'
            },
            {
                ma_lich_hen: 'LH002',
                ten_benh_nhan: 'Trần Thị B',
                ten_bac_si: 'BS. Lê Hoàng Phúc',
                ten_khoa: 'Khoa Nội',
                ngay_hen: '2024-01-16',
                thoi_gian_hen: '14:00',
                ma_trang_thai: 'TT02',
                ten_trang_thai: 'Đã xác nhận',
                trieu_chung: 'Đau bụng',
                email: 'tranthib@email.com',
                so_dien_thoai: '0901234568'
            }
        ];
        renderAppointments(mockData);
        updatePagination(25, 3);
    }
});
                const statusText = row.querySelector('.status-badge').textContent.trim();
                
                // Lưu trạng thái vào sessionStorage để trang chi tiết có thể đọc được
                sessionStorage.setItem('currentViewStatus', statusText);
                
                window.location.href = 'xemchitietlichhenadmin.html';
            });
        });

        // ── Handle appointment status update coming back from detail page ─
        const cancelled = sessionStorage.getItem('cancelledAppointment');
        if (cancelled) {
            sessionStorage.removeItem('cancelledAppointment');

            const row = document.querySelector(`tr[data-id="${cancelled}"]`);
            if (row) {
                const badge = row.querySelector('.status-badge');
                if (badge && !badge.classList.contains('status-cancelled')) {
                    badge.className = 'status-badge status-cancelled';
                    badge.textContent = 'Đã hủy';

                    const confirmedEl = document.getElementById('statConfirmed');
                    const cancelledEl = document.getElementById('statCancelled');
                    confirmedEl.textContent = Math.max(0, parseInt(confirmedEl.textContent) - 1);
                    cancelledEl.textContent = parseInt(cancelledEl.textContent) + 1;
                }

                const toast = document.getElementById('toastEl');
                document.getElementById('toastMsg').textContent = `Đã hủy lịch hẹn ${cancelled} thành công!`;
                toast.classList.add('show');
                setTimeout(function() { toast.classList.remove('show'); }, 3500);
            }
        }

        const completed = sessionStorage.getItem('completedAppointment');
        if (completed) {
            sessionStorage.removeItem('completedAppointment');

            const row = document.querySelector(`tr[data-id="${completed}"]`);
            if (row) {
                const badge = row.querySelector('.status-badge');
                if (badge && !badge.classList.contains('status-completed')) {
                    const wasConfirmed = badge.classList.contains('status-confirmed');
                    badge.className = 'status-badge status-completed';
                    badge.textContent = 'Đã khám xong';

                    if (wasConfirmed) {
                        const confirmedEl = document.getElementById('statConfirmed');
                        confirmedEl.textContent = Math.max(0, parseInt(confirmedEl.textContent) - 1);
                    }
                    const completedEl = document.getElementById('statCompleted');
                    completedEl.textContent = parseInt(completedEl.textContent) + 1;
                }

                const toast = document.getElementById('toastEl');
                document.getElementById('toastMsg').textContent = `Lịch hẹn ${completed} đã khám xong!`;
                toast.classList.add('show');
                setTimeout(function() { toast.classList.remove('show'); }, 3500);
            }
        }
