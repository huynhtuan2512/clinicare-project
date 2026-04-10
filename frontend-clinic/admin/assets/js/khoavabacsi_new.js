// khoavabacsi.js - Quản lý khoa và bác sĩ với API backend

document.addEventListener('DOMContentLoaded', function() {
    // Kiểm tra quyền admin
    requireAdmin();

    // Biến global
    let currentView = 'departments'; // 'departments' hoặc 'doctors'
    let currentDepartmentId = null;

    // Khởi tạo
    loadDepartments();
    setupEventListeners();

    // Tải danh sách khoa
    async function loadDepartments() {
        try {
            const response = await apiRequest('/departments');
            renderDepartments(response.data || []);
        } catch (error) {
            console.error('Lỗi tải danh sách khoa:', error);
            showMockDepartments();
        }
    }

    // Render danh sách khoa
    function renderDepartments(departments) {
        const container = document.getElementById('departmentsList');
        if (!container) return;

        container.innerHTML = departments.map(dept => `
            <div class="department-card">
                <div class="department-header">
                    <h3>${dept.ten_khoa}</h3>
                    <span class="department-code">${dept.ma_khoa}</span>
                </div>
                <p class="department-description">${dept.mo_ta || 'Chưa có mô tả'}</p>
                <div class="department-actions">
                    <button class="btn btn-primary" onclick="viewDoctors('${dept.ma_khoa}')">
                        Xem bác sĩ (${dept.so_bac_si || 0})
                    </button>
                    <button class="btn btn-secondary" onclick="editDepartment('${dept.ma_khoa}')">Sửa</button>
                    <button class="btn btn-danger" onclick="deleteDepartment('${dept.ma_khoa}')">Xóa</button>
                </div>
            </div>
        `).join('');

        showDepartmentsView();
    }

    // Tải bác sĩ theo khoa
    async function loadDoctorsByDepartment(deptId) {
        try {
            const response = await apiRequest(`/doctors?department_id=${deptId}`);
            renderDoctors(response.data || [], deptId);
        } catch (error) {
            console.error('Lỗi tải danh sách bác sĩ:', error);
            showMockDoctors(deptId);
        }
    }

    // Render danh sách bác sĩ
    function renderDoctors(doctors, deptId) {
        const container = document.getElementById('doctorsList');
        if (!container) return;

        container.innerHTML = `
            <div class="doctors-header">
                <button class="btn btn-back" onclick="showDepartmentsView()">← Quay lại danh sách khoa</button>
                <button class="btn btn-primary" onclick="addDoctor('${deptId}')">+ Thêm bác sĩ</button>
            </div>
            <div class="doctors-grid">
                ${doctors.map(doctor => `
                    <div class="doctor-card">
                        <div class="doctor-avatar">
                            <i class="fas fa-user-md"></i>
                        </div>
                        <div class="doctor-info">
                            <h4>${doctor.ten_bac_si}</h4>
                            <p class="doctor-specialty">${doctor.chuyen_khoa}</p>
                            <p class="doctor-contact">${doctor.email}</p>
                            <p class="doctor-phone">${doctor.so_dien_thoai}</p>
                        </div>
                        <div class="doctor-actions">
                            <button class="btn btn-sm btn-warning" onclick="editDoctor('${doctor.ma_bac_si}')">Sửa</button>
                            <button class="btn btn-sm btn-danger" onclick="deleteDoctor('${doctor.ma_bac_si}')">Xóa</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

        showDoctorsView();
    }

    // Hiển thị view khoa
    window.showDepartmentsView = function() {
        currentView = 'departments';
        document.getElementById('departmentsView').style.display = 'block';
        document.getElementById('doctorsView').style.display = 'none';
    };

    // Hiển thị view bác sĩ
    function showDoctorsView() {
        currentView = 'doctors';
        document.getElementById('departmentsView').style.display = 'none';
        document.getElementById('doctorsView').style.display = 'block';
    }

    // Xem bác sĩ của khoa
    window.viewDoctors = function(deptId) {
        currentDepartmentId = deptId;
        loadDoctorsByDepartment(deptId);
    };

    // Thêm khoa mới
    window.addDepartment = function() {
        openDepartmentModal('Thêm khoa mới');
    };

    // Sửa khoa
    window.editDepartment = async function(deptId) {
        try {
            const response = await apiRequest(`/departments/${deptId}`);
            const dept = response.data;

            openDepartmentModal('Sửa khoa', dept);
        } catch (error) {
            alert('Lỗi tải thông tin khoa: ' + error.message);
        }
    };

    // Xóa khoa
    window.deleteDepartment = async function(deptId) {
        if (!confirm('Bạn có chắc muốn xóa khoa này?')) return;

        try {
            await apiRequest(`/departments/${deptId}`, { method: 'DELETE' });
            loadDepartments();
            alert('Xóa khoa thành công!');
        } catch (error) {
            alert('Lỗi xóa khoa: ' + error.message);
        }
    };

    // Thêm bác sĩ
    window.addDoctor = function(deptId) {
        openDoctorModal('Thêm bác sĩ mới', { ma_khoa: deptId });
    };

    // Sửa bác sĩ
    window.editDoctor = async function(doctorId) {
        try {
            const response = await apiRequest(`/doctors/${doctorId}`);
            const doctor = response.data;

            openDoctorModal('Sửa bác sĩ', doctor);
        } catch (error) {
            alert('Lỗi tải thông tin bác sĩ: ' + error.message);
        }
    };

    // Xóa bác sĩ
    window.deleteDoctor = async function(doctorId) {
        if (!confirm('Bạn có chắc muốn xóa bác sĩ này?')) return;

        try {
            await apiRequest(`/doctors/${doctorId}`, { method: 'DELETE' });
            if (currentDepartmentId) {
                loadDoctorsByDepartment(currentDepartmentId);
            }
            alert('Xóa bác sĩ thành công!');
        } catch (error) {
            alert('Lỗi xóa bác sĩ: ' + error.message);
        }
    };

    // Mở modal khoa
    function openDepartmentModal(title, dept = null) {
        const modal = document.getElementById('departmentModal');
        const form = document.getElementById('departmentForm');

        document.getElementById('departmentModalTitle').textContent = title;

        if (dept) {
            form.maKhoa.value = dept.ma_khoa;
            form.tenKhoa.value = dept.ten_khoa;
            form.moTa.value = dept.mo_ta || '';
        } else {
            form.reset();
        }

        modal.style.display = 'block';
    }

    // Mở modal bác sĩ
    function openDoctorModal(title, doctor = null) {
        const modal = document.getElementById('doctorModal');
        const form = document.getElementById('doctorForm');

        document.getElementById('doctorModalTitle').textContent = title;

        if (doctor) {
            form.maBacSi.value = doctor.ma_bac_si;
            form.tenBacSi.value = doctor.ten_bac_si;
            form.chuyenKhoa.value = doctor.chuyen_khoa;
            form.email.value = doctor.email;
            form.soDienThoai.value = doctor.so_dien_thoai;
            form.maKhoa.value = doctor.ma_khoa;
        } else {
            form.reset();
            if (doctor && doctor.ma_khoa) {
                form.maKhoa.value = doctor.ma_khoa;
            }
        }

        modal.style.display = 'block';
    }

    // Lưu khoa
    window.saveDepartment = async function() {
        const form = document.getElementById('departmentForm');
        const formData = new FormData(form);

        const deptData = {
            ma_khoa: formData.get('maKhoa'),
            ten_khoa: formData.get('tenKhoa'),
            mo_ta: formData.get('moTa')
        };

        try {
            if (deptData.ma_khoa) {
                // Update
                await apiRequest(`/departments/${deptData.ma_khoa}`, {
                    method: 'PUT',
                    body: JSON.stringify(deptData)
                });
            } else {
                // Create
                await apiRequest('/departments', {
                    method: 'POST',
                    body: JSON.stringify(deptData)
                });
            }

            document.getElementById('departmentModal').style.display = 'none';
            loadDepartments();
            alert('Lưu khoa thành công!');
        } catch (error) {
            alert('Lỗi lưu khoa: ' + error.message);
        }
    };

    // Lưu bác sĩ
    window.saveDoctor = async function() {
        const form = document.getElementById('doctorForm');
        const formData = new FormData(form);

        const doctorData = {
            ma_bac_si: formData.get('maBacSi'),
            ten_bac_si: formData.get('tenBacSi'),
            chuyen_khoa: formData.get('chuyenKhoa'),
            email: formData.get('email'),
            so_dien_thoai: formData.get('soDienThoai'),
            ma_khoa: formData.get('maKhoa')
        };

        try {
            if (doctorData.ma_bac_si) {
                // Update
                await apiRequest(`/doctors/${doctorData.ma_bac_si}`, {
                    method: 'PUT',
                    body: JSON.stringify(doctorData)
                });
            } else {
                // Create
                await apiRequest('/doctors', {
                    method: 'POST',
                    body: JSON.stringify(doctorData)
                });
            }

            document.getElementById('doctorModal').style.display = 'none';
            if (currentDepartmentId) {
                loadDoctorsByDepartment(currentDepartmentId);
            }
            alert('Lưu bác sĩ thành công!');
        } catch (error) {
            alert('Lỗi lưu bác sĩ: ' + error.message);
        }
    };

    // Setup event listeners
    function setupEventListeners() {
        // Close modals
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', function() {
                this.closest('.modal').style.display = 'none';
            });
        });

        // Click outside modal
        window.addEventListener('click', function(e) {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    // Dữ liệu mẫu khi API chưa sẵn sàng
    function showMockDepartments() {
        const mockData = [
            { ma_khoa: 'NK', ten_khoa: 'Khoa Nội', mo_ta: 'Khoa nội tổng quát', so_bac_si: 7 },
            { ma_khoa: 'NG', ten_khoa: 'Khoa Ngoại', mo_ta: 'Khoa ngoại tổng quát', so_bac_si: 9 }
        ];
        renderDepartments(mockData);
    }

    function showMockDoctors(deptId) {
        const mockDoctors = [
            { ma_bac_si: 'BS001', ten_bac_si: 'BS. Nguyễn Văn An', chuyen_khoa: 'Nội khoa', email: 'nva@clinicare.vn', so_dien_thoai: '0901234567' },
            { ma_bac_si: 'BS002', ten_bac_si: 'BS. Trần Thị Mai', chuyen_khoa: 'Nội khoa', email: 'ttm@clinicare.vn', so_dien_thoai: '0901234568' }
        ];
        renderDoctors(mockDoctors, deptId);
    }
});