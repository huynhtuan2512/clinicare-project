        // ── State ──
        let selectedTime = '09:00';
        let selectedDate = new Date(2026, 3, 15); // Apr 15 2026
        let dateConfirmed = true;
        let calViewYear = selectedDate.getFullYear();
        let calViewMonth = selectedDate.getMonth();

        // ── Doctor data by department ──
        const doctorsByDepartment = {
            'Khoa nội':                   ['BS. Nguyễn Văn A', 'BS. Trần Thị Mai'],
            'Khoa ngoại':                 ['BS. Lê Văn Hùng', 'BS. Phạm Minh Tuấn'],
            'Khoa nhi':                   ['BS. Nguyễn Thị Lan', 'BS. Trần Văn Bình'],
            'Khoa tim mạch':              ['BS. Trần Thị Mai', 'BS. Phạm Minh Tuấn', 'BS. Nguyễn Văn A'],
            'Khoa tiêu hóa':              ['BS. Lê Thị Hoa', 'BS. Nguyễn Minh Khoa'],
            'Khoa da liễu':              ['BS. Trần Thị Ngọc', 'BS. Phạm Văn Dũng'],
            'Khoa hô hấp':               ['BS. Nguyễn Văn Tú', 'BS. Lê Thị Bích'],
            'Khoa tai mũi họng':         ['BS. Trần Minh Đức', 'BS. Nguyễn Thị Thu'],
            'Khoa sản':                  ['BS. Lê Thị Hương', 'BS. Phạm Thị Linh'],
            'Khoa răng hàm mặt':         ['BS. Nguyễn Văn Phong', 'BS. Trần Thị Kim'],
            'Khoa thần kinh':            ['BS. Phạm Văn Hải', 'BS. Nguyễn Thị Yến'],
            'Khoa tiết niệu':            ['BS. Lê Văn Nam', 'BS. Trần Minh Quang'],
            'Khoa ung bướu':             ['BS. Nguyễn Thị Hà', 'BS. Phạm Văn Long'],
            'Khoa chỉnh hình':           ['BS. Trần Văn Sơn', 'BS. Lê Thị Mai'],
            'Khoa chẩn đoán hình ảnh':   ['BS. Nguyễn Văn Khoa', 'BS. Phạm Thị Hoa'],
        };

        // ── Department change handler ──
        function onDepartmentChange(sel) {
            const dept = sel.value;
            const doctorSel = document.getElementById('doctor');

            // Reset danh sách bác sĩ
            doctorSel.innerHTML = '<option value="">-- Chọn bác sĩ --</option>';

            if (!dept) {
                // Người dùng chọn "Chọn khoa" → disable, để trống
                doctorSel.disabled = true;
                return;
            }

            // Có khoa hợp lệ → populate bác sĩ theo khoa mới
            doctorSel.disabled = false;
            const doctors = doctorsByDepartment[dept] || [];
            doctors.forEach(name => {
                const opt = document.createElement('option');
                opt.value = name;
                opt.textContent = name;
                doctorSel.appendChild(opt);
            });
            // Không tự chọn bác sĩ nào — để người dùng chọn
        }

        // ── Helper: show/clear field error ──
        function setError(fieldId, errId, show) {
            const field = document.getElementById(fieldId);
            const err = document.getElementById(errId);
            if (show) {
                field.classList.add('input-error');
                err.classList.add('show');
            } else {
                field.classList.remove('input-error');
                err.classList.remove('show');
            }
        }

        // ── Save: validate bắt buộc phải chọn khoa ──
        function handleSave() {
            let valid = true;

            const dept = document.getElementById('department').value;
            if (!dept) {
                setError('department', 'err-department', true);
                valid = false;
            } else {
                setError('department', 'err-department', false);
            }

            const description = document.getElementById('description').value.trim();
            if (!description) {
                setError('description', 'err-description', true);
                valid = false;
            } else {
                setError('description', 'err-description', false);
            }

            if (!valid) return;

            alert('Lưu thay đổi thành công!');
            window.location.href = 'quanlylichhenadmin.html';
        }

        // ── Init: populate doctor list theo khoa đang được chọn sẵn ──
        (function initDepartment() {
            const deptSel = document.getElementById('department');
            const doctorSel = document.getElementById('doctor');
            const dept = deptSel.value; // "Khoa tim mạch" (pre-selected)

            doctorSel.innerHTML = '<option value="">-- Chọn bác sĩ --</option>';

            if (!dept) {
                doctorSel.disabled = true;
            } else {
                doctorSel.disabled = false;
                const doctors = doctorsByDepartment[dept] || [];
                doctors.forEach(name => {
                    const opt = document.createElement('option');
                    opt.value = name;
                    opt.textContent = name;
                    doctorSel.appendChild(opt);
                });
                // Giữ lại bác sĩ cũ nếu còn trong danh sách khoa
                const previousDoctor = 'BS. Trần Thị Mai';
                Array.from(doctorSel.options).forEach(opt => {
                    if (opt.value === previousDoctor) opt.selected = true;
                });
            }
        })();

        // ── Auto-clear errors khi người dùng sửa ──
        document.getElementById('department').addEventListener('change', function() {
            if (this.value) setError('department', 'err-department', false);
        });
        document.getElementById('description').addEventListener('input', function() {
            if (this.value.trim()) setError('description', 'err-description', false);
        });

        // ── Calendar ──
        function buildCalendar() {
            const cal = document.getElementById('calendarEl');
            const today = new Date();
            today.setHours(0,0,0,0);
            const firstDay = new Date(calViewYear, calViewMonth, 1);
            const daysInMonth = new Date(calViewYear, calViewMonth + 1, 0).getDate();
            const monthNames = ['Tháng 1','Tháng 2','Tháng 3','Tháng 4','Tháng 5','Tháng 6','Tháng 7','Tháng 8','Tháng 9','Tháng 10','Tháng 11','Tháng 12'];

            let startDow = firstDay.getDay();

            let html = `
              <div class="cal-header">
                <button onclick="prevMonth(event)">&#8249;</button>
                <span class="cal-month-year">${monthNames[calViewMonth]} ${calViewYear}</span>
                <button onclick="nextMonth(event)">&#8250;</button>
              </div>
              <div class="cal-weekdays">
                <span>CN</span><span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span>
              </div>
              <div class="cal-days">`;

            for (let i = 0; i < startDow; i++) {
                html += `<button class="cal-day empty" disabled></button>`;
            }

            for (let d = 1; d <= daysInMonth; d++) {
                const date = new Date(calViewYear, calViewMonth, d);
                const dow = date.getDay();
                const isWeekend = (dow === 0 || dow === 6);
                const isPast = date < today;
                const isToday = date.getTime() === today.getTime();
                const isSelected = selectedDate && date.getTime() === selectedDate.getTime();
                let cls = 'cal-day';
                if (isWeekend || isPast) cls += ' weekend';
                if (isToday) cls += ' today';
                if (isSelected) cls += ' selected';
                const disabled = isWeekend || isPast ? 'disabled' : '';
                html += `<button class="${cls}" ${disabled} onclick="selectDay(${d}, event)">${d}</button>`;
            }

            html += `</div>`;
            cal.innerHTML = html;
        }

        function toggleCalendar() {
            const cal = document.getElementById('calendarEl');
            if (cal.classList.contains('open')) {
                cal.classList.remove('open');
            } else {
                buildCalendar();
                cal.classList.add('open');
            }
        }

        function prevMonth(e) {
            e.stopPropagation();
            calViewMonth--;
            if (calViewMonth < 0) { calViewMonth = 11; calViewYear--; }
            buildCalendar();
        }

        function nextMonth(e) {
            e.stopPropagation();
            calViewMonth++;
            if (calViewMonth > 11) { calViewMonth = 0; calViewYear++; }
            buildCalendar();
        }

        function selectDay(d, e) {
            e.stopPropagation();
            selectedDate = new Date(calViewYear, calViewMonth, d);
            dateConfirmed = false;

            const dd = String(d).padStart(2,'0');
            const mm = String(calViewMonth+1).padStart(2,'0');
            document.getElementById('dateText').textContent = `${dd}/${mm}/${calViewYear}`;
            document.getElementById('appointmentDate').value = `${calViewYear}-${mm}-${dd}`;

            const btn = document.getElementById('confirmDateBtn');
            btn.disabled = false;
            btn.classList.remove('confirmed');
            btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg> Xác nhận`;

            document.getElementById('timeSlotSection').style.display = '';

            buildCalendar();
            document.getElementById('calendarEl').classList.remove('open');
        }

        function confirmDate() {
            dateConfirmed = true;
            const btn = document.getElementById('confirmDateBtn');
            btn.classList.add('confirmed');
            btn.disabled = true;
            btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg> Đã xác nhận`;
        }

        document.addEventListener('click', function(e) {
            const wrapper = document.getElementById('dateWrapper');
            if (wrapper && !wrapper.contains(e.target)) {
                document.getElementById('calendarEl').classList.remove('open');
            }
        });

        // ── Time Slot ──
        function selectTime(el) {
            document.querySelectorAll('.time-slot').forEach(b => b.classList.remove('selected'));
            el.classList.add('selected');
            selectedTime = el.dataset.time;
            document.getElementById('appointmentTime').value = selectedTime;
        }
