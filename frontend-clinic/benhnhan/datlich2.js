// datlich2.js - Tích hợp đặt lịch với backend API

document.addEventListener('DOMContentLoaded', function() {
    // Kiểm tra đăng nhập
    requireLogin();

    // Khởi tạo các element
    const symptomInput = document.getElementById('symptomInput');
    const suggestBtn = document.getElementById('suggestBtn');
    const departmentSelect = document.getElementById('departmentSelect');
    const doctorSelect = document.getElementById('doctorSelect');
    const timeSlots = document.getElementById('timeSlots');
    const bookBtn = document.getElementById('bookBtn');

    let selectedDepartment = null;
    let selectedDoctor = null;
    let selectedSlot = null;

    // 1. Gợi ý khoa từ triệu chứng
    suggestBtn.addEventListener('click', async function() {
        const symptoms = symptomInput.value.trim();
        if (!symptoms) {
            alert('Vui lòng nhập triệu chứng!');
            return;
        }

        try {
            const response = await apiRequest('/departments/suggest', {
                method: 'POST',
                body: JSON.stringify({ symptoms })
            });

            if (response.data && response.data.length > 0) {
                // Hiển thị khoa được gợi ý
                loadDepartments(response.data[0].ma_khoa);
            } else {
                alert('Không tìm thấy khoa phù hợp!');
            }
        } catch (error) {
            alert('Lỗi: ' + error.message);
        }
    });

    // 2. Tải danh sách khoa
    async function loadDepartments(selectedDeptId = null) {
        try {
            const response = await apiRequest('/departments');
            departmentSelect.innerHTML = '<option value="">Chọn khoa</option>';

            response.data.forEach(dept => {
                const option = document.createElement('option');
                option.value = dept.ma_khoa;
                option.textContent = dept.ten_khoa;
                if (selectedDeptId && dept.ma_khoa === selectedDeptId) {
                    option.selected = true;
                    selectedDepartment = dept;
                }
                departmentSelect.appendChild(option);
            });
        } catch (error) {
            alert('Lỗi tải danh sách khoa: ' + error.message);
        }
    }

    // 3. Khi chọn khoa
    departmentSelect.addEventListener('change', function() {
        selectedDepartment = this.value;
        if (selectedDepartment) {
            loadDoctors(selectedDepartment);
        } else {
            doctorSelect.innerHTML = '<option value="">Chọn bác sĩ</option>';
            timeSlots.innerHTML = '';
        }
    });

    // 4. Tải danh sách bác sĩ theo khoa
    async function loadDoctors(deptId) {
        try {
            const response = await apiRequest(`/doctors?department_id=${deptId}`);
            doctorSelect.innerHTML = '<option value="">Chọn bác sĩ</option>';

            response.data.forEach(doctor => {
                const option = document.createElement('option');
                option.value = doctor.ma_bac_si;
                option.textContent = `${doctor.ten_bac_si} - ${doctor.chuyen_khoa}`;
                doctorSelect.appendChild(option);
            });
        } catch (error) {
            alert('Lỗi tải danh sách bác sĩ: ' + error.message);
        }
    }

    // 5. Khi chọn bác sĩ
    doctorSelect.addEventListener('change', function() {
        selectedDoctor = this.value;
        if (selectedDoctor) {
            loadTimeSlots(selectedDoctor);
        } else {
            timeSlots.innerHTML = '';
        }
    });

    // 6. Tải khung giờ khám
    async function loadTimeSlots(doctorId) {
        try {
            const response = await apiRequest(`/doctors/${doctorId}/slots`);
            timeSlots.innerHTML = '';

            if (response.data && response.data.length > 0) {
                response.data.forEach(slot => {
                    const slotDiv = document.createElement('div');
                    slotDiv.className = 'time-slot';
                    slotDiv.textContent = slot.thoi_gian;
                    slotDiv.addEventListener('click', function() {
                        // Bỏ chọn slot cũ
                        document.querySelectorAll('.time-slot.selected').forEach(el => {
                            el.classList.remove('selected');
                        });
                        // Chọn slot mới
                        this.classList.add('selected');
                        selectedSlot = slot;
                    });
                    timeSlots.appendChild(slotDiv);
                });
            } else {
                timeSlots.innerHTML = '<p>Không có khung giờ trống</p>';
            }
        } catch (error) {
            alert('Lỗi tải khung giờ: ' + error.message);
        }
    }

    // 7. Đặt lịch
    bookBtn.addEventListener('click', async function() {
        if (!selectedDepartment || !selectedDoctor || !selectedSlot) {
            alert('Vui lòng chọn đầy đủ thông tin!');
            return;
        }

        try {
            const bookingData = {
                ma_bac_si: selectedDoctor,
                ma_khoa: selectedDepartment,
                thoi_gian_hen: selectedSlot.thoi_gian,
                ngay_hen: new Date().toISOString().split('T')[0], // Hôm nay
                trieu_chung: symptomInput.value.trim()
            };

            const response = await apiRequest('/appointments/bookings', {
                method: 'POST',
                body: JSON.stringify(bookingData)
            });

            alert('Đặt lịch thành công!');
            // Reset form
            symptomInput.value = '';
            departmentSelect.value = '';
            doctorSelect.value = '';
            timeSlots.innerHTML = '';
            selectedDepartment = selectedDoctor = selectedSlot = null;

        } catch (error) {
            alert('Lỗi đặt lịch: ' + error.message);
        }
    });

    // Khởi tạo
    loadDepartments();
});