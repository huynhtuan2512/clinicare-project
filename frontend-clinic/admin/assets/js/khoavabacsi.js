// ═══════════════════════════════════════════════════════════════
// DATA
// ═══════════════════════════════════════════════════════════════

const TRASH_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>`;

let khoaData = [
  { id: 1, ma: 'NK',  ten: 'Nội',           truong: 'BS. Hoàng Văn Em',    soBacSi: 7 },
  { id: 2, ma: 'NG',  ten: 'Ngoại',         truong: 'BS. Vũ Thị Phương',   soBacSi: 9 },
  { id: 3, ma: 'NHI', ten: 'Nhi',           truong: 'BS. Trần Thị Bình',   soBacSi: 6 },
  { id: 4, ma: 'TM',  ten: 'Tim mạch',      truong: 'BS. Nguyễn Văn An',   soBacSi: 8 },
  { id: 5, ma: 'TH',  ten: 'Tiêu hóa',      truong: 'BS. Lý Văn Hùng',     soBacSi: 5 },
  { id: 6, ma: 'DL',  ten: 'Da liễu',       truong: 'BS. Phạm Thị Dung',   soBacSi: 4 },
  { id: 7, ma: 'HH',  ten: 'Hô hấp',        truong: 'BS. Ngô Văn Khoa',    soBacSi: 5 },
  { id: 8, ma: 'TMH', ten: 'Tai mũi họng',  truong: 'BS. Bùi Thị Hoa',     soBacSi: 5 },
  { id: 9, ma: 'SS',  ten: 'Sản',           truong: 'BS. Ngô Thị Lan',     soBacSi: 6 },
  { id: 10,ma: 'RHM', ten: 'Răng hàm mặt', truong: 'BS. Đặng Văn Long',   soBacSi: 4 },
];

let doctorData = {
  1: [
    { id: 101, name: 'BS. Nguyễn Văn An',   specialty: 'Nội tổng quát', phone: '0901234567', email: 'nva@clinicare.vn',  chucVu: 'Trưởng khoa', namKN: 5, ngaySinh: '15/03/1985', gioiTinh: 'Nam', maBacSi: 'BS001', lichLamViec: 'T2, T3, T4, T5, T6, T7', diaChi: 'Số 123 Đường Nguyễn Huệ, Quận 1, TP. HCM', moTa: 'Chuyên sâu về nội tổng quát, có kinh nghiệm điều trị các bệnh lý phức tạp.' },
    { id: 102, name: 'BS. Trần Thị Mai',    specialty: 'Nội tổng quát', phone: '0901234568', email: 'ttm@clinicare.vn',  chucVu: 'Bác sĩ',     namKN: 3, ngaySinh: '22/07/1990', gioiTinh: 'Nữ',  maBacSi: 'BS002', lichLamViec: 'T2, T3, T5, T6', diaChi: 'Quận 3, TP. HCM', moTa: 'Chuyên về nội tổng quát và dinh dưỡng lâm sàng.' },
    { id: 103, name: 'BS. Lê Hoàng Phúc',  specialty: 'Nội tổng quát', phone: '0901234569', email: 'lhp@clinicare.vn',  chucVu: 'Bác sĩ',     namKN: 4, ngaySinh: '10/11/1988', gioiTinh: 'Nam', maBacSi: 'BS003', lichLamViec: 'T2, T4, T6', diaChi: 'Quận Bình Thạnh, TP. HCM', moTa: 'Chuyên về nội khoa tổng quát.' },
    { id: 104, name: 'BS. Phạm Thu Hà',    specialty: 'Nội khoa',      phone: '0901234570', email: 'pth@clinicare.vn',  chucVu: 'Bác sĩ',     namKN: 6, ngaySinh: '05/04/1986', gioiTinh: 'Nữ',  maBacSi: 'BS004', lichLamViec: 'T3, T4, T5, T7', diaChi: 'Quận 10, TP. HCM', moTa: 'Kinh nghiệm điều trị bệnh nội khoa mãn tính.' },
    { id: 105, name: 'BS. Hoàng Văn Đức',  specialty: 'Nội tiết',      phone: '0901234571', email: 'hvd@clinicare.vn',  chucVu: 'Phó khoa',   namKN: 8, ngaySinh: '18/09/1980', gioiTinh: 'Nam', maBacSi: 'BS005', lichLamViec: 'T2, T3, T4, T5, T6', diaChi: 'Quận 7, TP. HCM', moTa: 'Chuyên gia nội tiết và đái tháo đường.' },
    { id: 106, name: 'BS. Võ Thị Lan',     specialty: 'Nội tổng quát', phone: '0901234572', email: 'vtl@clinicare.vn',  chucVu: 'Bác sĩ',     namKN: 2, ngaySinh: '30/12/1993', gioiTinh: 'Nữ',  maBacSi: 'BS006', lichLamViec: 'T3, T5, T6', diaChi: 'Quận Tân Bình, TP. HCM', moTa: 'Bác sĩ nội khoa với chuyên môn về tim mạch cơ bản.' },
    { id: 107, name: 'BS. Đặng Minh Tuấn', specialty: 'Nội khoa',      phone: '0901234573', email: 'dmt@clinicare.vn',  chucVu: 'Bác sĩ',     namKN: 5, ngaySinh: '14/06/1987', gioiTinh: 'Nam', maBacSi: 'BS007', lichLamViec: 'T2, T4, T5, T7', diaChi: 'Quận Gò Vấp, TP. HCM', moTa: 'Chuyên về nội khoa tổng quát và siêu âm.' },
  ],
  2: [
    { id: 201, name: 'BS. Vũ Thị Phương',  specialty: 'Ngoại tổng quát', phone: '0902345001', email: 'vtp@clinicare.vn', chucVu: 'Trưởng khoa', namKN: 10, ngaySinh: '03/01/1978', gioiTinh: 'Nữ',  maBacSi: 'BS201', lichLamViec: 'T2, T3, T4, T5, T6, T7', diaChi: 'Quận 1, TP. HCM', moTa: 'Chuyên gia phẫu thuật ngoại tổng quát với hơn 10 năm kinh nghiệm.' },
    { id: 202, name: 'BS. Ngô Quang Hùng', specialty: 'Ngoại thần kinh', phone: '0902345002', email: 'nqh@clinicare.vn', chucVu: 'Phó khoa',   namKN: 7,  ngaySinh: '20/05/1982', gioiTinh: 'Nam', maBacSi: 'BS202', lichLamViec: 'T2, T3, T5, T6', diaChi: 'Quận 3, TP. HCM', moTa: 'Chuyên về phẫu thuật thần kinh cột sống.' },
    { id: 203, name: 'BS. Lưu Thanh Hà',   specialty: 'Ngoại tổng quát', phone: '0902345003', email: 'lth@clinicare.vn', chucVu: 'Bác sĩ',     namKN: 4,  ngaySinh: '11/08/1989', gioiTinh: 'Nữ',  maBacSi: 'BS203', lichLamViec: 'T3, T4, T6', diaChi: 'Quận 5, TP. HCM', moTa: 'Bác sĩ ngoại khoa tổng quát.' },
  ],
  3: [
    { id: 301, name: 'BS. Trần Thị Bình',  specialty: 'Nhi tổng quát', phone: '0903456001', email: 'ttb@clinicare.vn', chucVu: 'Trưởng khoa', namKN: 9, ngaySinh: '25/03/1979', gioiTinh: 'Nữ',  maBacSi: 'BS301', lichLamViec: 'T2, T3, T4, T5, T6', diaChi: 'Quận 10, TP. HCM', moTa: 'Chuyên gia nhi khoa với kinh nghiệm lâu năm.' },
    { id: 302, name: 'BS. Đinh Quốc Toàn', specialty: 'Nhi tổng quát', phone: '0903456002', email: 'dqt@clinicare.vn', chucVu: 'Bác sĩ',     namKN: 5, ngaySinh: '07/09/1987', gioiTinh: 'Nam', maBacSi: 'BS302', lichLamViec: 'T2, T4, T5, T7', diaChi: 'Quận Phú Nhuận, TP. HCM', moTa: 'Chuyên về nhi khoa và dinh dưỡng trẻ em.' },
  ],
  4: [
    { id: 401, name: 'BS. Nguyễn Minh Tâm',specialty: 'Tim mạch',      phone: '0904567001', email: 'nmt@clinicare.vn', chucVu: 'Trưởng khoa', namKN: 12, ngaySinh: '14/02/1976', gioiTinh: 'Nam', maBacSi: 'BS401', lichLamViec: 'T2, T3, T4, T5, T6, T7', diaChi: 'Quận 1, TP. HCM', moTa: 'Chuyên gia tim mạch can thiệp hàng đầu.' },
    { id: 402, name: 'BS. Lê Thị Kim Oanh', specialty: 'Tim mạch',     phone: '0904567002', email: 'ltko@clinicare.vn',chucVu: 'Phó khoa',   namKN: 8,  ngaySinh: '19/06/1981', gioiTinh: 'Nữ',  maBacSi: 'BS402', lichLamViec: 'T2, T3, T5, T6', diaChi: 'Quận 3, TP. HCM', moTa: 'Chuyên về siêu âm tim và điện tâm đồ.' },
  ],
};

// Bổ sung data mặc định cho khoa chưa có bác sĩ
for (let i = 5; i <= 10; i++) {
  if (!doctorData[i]) doctorData[i] = [];
}

// Default schedule: Sáng 7:00-11:00, Chiều 13:30-16:30
function getDefaultSchedule() {
  return { morning: { start: 7*60, end: 11*60 }, afternoon: { start: 13*60+30, end: 16*60+30 } };
}

// Store work hours per doctor (T2-T6 unified schedule)
const doctorWorkHours = {};

function getDocWorkHours(doctorId) {
  if (!doctorWorkHours[doctorId]) {
    doctorWorkHours[doctorId] = { morning: { start: '07:00', end: '11:00' }, afternoon: { start: '13:30', end: '16:30' } };
  }
  return doctorWorkHours[doctorId];
}

function renderWorkHoursDisplay() {
  const container = document.getElementById('workHoursDisplay');
  if (!container) return;
  const wh = getDocWorkHours(currentDoctorId);
  const days = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6'];
  container.innerHTML = `
    <div class="work-hours-grid">
      ${days.map(day => `
        <div class="work-hours-day">
          <div class="work-hours-day-label">${day}</div>
          <div class="work-hours-session">
            <span class="session-label">Buổi sáng</span>
            <span>${wh.morning.start} – ${wh.morning.end}</span>
          </div>
          <div class="work-hours-session" style="margin-bottom:0;">
            <span class="session-label">Buổi chiều</span>
            <span>${wh.afternoon.start} – ${wh.afternoon.end}</span>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function openWorkHoursEditModal() { openWorkHoursPopup(); }

function openWorkHoursPopup() {
  // Mở popup lịch làm việc kiểu khoavabacsi cho ngày hiện tại
  const now = new Date();
  const key = dateKey(now.getFullYear(), now.getMonth() + 1, now.getDate());
  // Nếu đã có giờ mặc định từ doctorWorkHours, đồng bộ vào doctorSchedules
  if (currentDoctorId) {
    const wh = getDocWorkHours(currentDoctorId);
    if (!doctorSchedules[currentDoctorId]) doctorSchedules[currentDoctorId] = {};
    if (!doctorSchedules[currentDoctorId][key]) {
      const parseTime = t => { const [h,m] = t.split(':').map(Number); return h*60+m; };
      doctorSchedules[currentDoctorId][key] = {
        morning:   { start: parseTime(wh.morning.start),   end: parseTime(wh.morning.end) },
        afternoon: { start: parseTime(wh.afternoon.start), end: parseTime(wh.afternoon.end) }
      };
    }
  }
  openDaySchedule(key);
  // Override tiêu đề để phù hợp context
  document.getElementById('schedPopupTitle').textContent = 'Chỉnh sửa giờ làm việc';
  document.getElementById('schedPopupSub').textContent = 'Kéo thanh để điều chỉnh khung giờ – áp dụng cho Thứ 2 – Thứ 6';
}

function saveWorkHours() {
  // Không dùng nữa, giữ để tránh lỗi tham chiếu
}


const doctorSchedules = {};

function getDoctorSchedule(doctorId, day) {
  if (!doctorSchedules[doctorId]) doctorSchedules[doctorId] = {};
  if (!doctorSchedules[doctorId][day]) doctorSchedules[doctorId][day] = getDefaultSchedule();
  return doctorSchedules[doctorId][day];
}

// State
let currentKhoaId = null;
let currentDoctorId = null;
let rowKhoaToDelete = null;
let rowDoctorToDelete = null;
let toastTimer = null;
let khoaIdCounter = 100;
let doctorIdCounter = 9000;
let activeDayTab = null;

// ═══════════════════════════════════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════════════════════════════════

function showView(id) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function goToKhoa() {
  currentKhoaId = null;
  currentDoctorId = null;
  document.getElementById('topbarTitle').textContent = 'Quản lý khoa và bác sĩ';
  document.getElementById('searchInput').value = '';
  renderKhoaTable();
  showView('viewKhoa');
}

function goToKhoaBacSi(khoaId) {
  currentKhoaId = khoaId;
  const khoa = khoaData.find(k => k.id === khoaId);
  document.getElementById('topbarTitle').textContent = 'Khoa ' + khoa.ten;
  document.getElementById('breadKhoa').textContent = 'Khoa ' + khoa.ten;
  document.getElementById('searchInput').value = '';
  renderDoctorTable(khoaId);
  showView('viewBacSi');
}

function goToBacSi() {
  if (currentKhoaId) goToKhoaBacSi(currentKhoaId);
}

function goToChiTiet(doctorId) {
  currentDoctorId = doctorId;
  popupDateKey = null;
  const now = new Date();
  calViewYear  = now.getFullYear();
  calViewMonth = now.getMonth();
  renderDoctorDetail(doctorId);
  showView('viewChiTiet');
}

// ═══════════════════════════════════════════════════════════════
// RENDER KHOA TABLE
// ═══════════════════════════════════════════════════════════════

function renderKhoaTable() {
  const tbody = document.getElementById('khoaTableBody');
  tbody.innerHTML = khoaData.map((k, i) => `
    <tr class="row-link" onclick="goToKhoaBacSi(${k.id})">
      <td class="stt">${i + 1}</td>
      <td class="ma-khoa">${k.ma}</td>
      <td class="ten-khoa">${k.ten}</td>
      <td class="truong-khoa">${k.truong || '—'}</td>
      <td class="so-bac-si">${(doctorData[k.id] || []).length}</td>
      <td class="actions">
        <button class="btn-delete" onclick="event.stopPropagation(); openDeleteKhoaModal(${k.id})">${TRASH_SVG} Xóa</button>
      </td>
    </tr>
  `).join('');
  document.getElementById('totalKhoa').textContent = khoaData.length;
  document.getElementById('totalBacSi').textContent = Object.values(doctorData).reduce((s, arr) => s + arr.length, 0);
}

// ═══════════════════════════════════════════════════════════════
// RENDER DOCTOR TABLE
// ═══════════════════════════════════════════════════════════════

function renderDoctorTable(khoaId) {
  const khoa = khoaData.find(k => k.id === khoaId);
  const doctors = doctorData[khoaId] || [];

  document.getElementById('khoaInfoCards').innerHTML = `
    <div class="info-card"><div class="label">Tên khoa</div><div class="value">${khoa.ten}</div></div>
    <div class="info-card"><div class="label">Trưởng khoa</div><div class="value">${khoa.truong || '—'}</div></div>
    <div class="info-card"><div class="label">Số lượng bác sĩ</div><div class="value" id="cardCount">${doctors.length} bác sĩ</div></div>
  `;
  document.getElementById('doctorCount').textContent = doctors.length;
  document.getElementById('addDoctorSubtitle').textContent = 'Điền thông tin để thêm bác sĩ vào Khoa ' + khoa.ten;

  const tbody = document.getElementById('doctorTableBody');
  if (doctors.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:32px;color:var(--muted);">Chưa có bác sĩ trong khoa này</td></tr>`;
    return;
  }
  tbody.innerHTML = doctors.map((d, i) => `
    <tr class="row-link" onclick="goToChiTiet(${d.id})">
      <td class="stt">${i + 1}</td>
      <td class="name">${d.name}</td>
      <td class="specialty">${d.specialty}</td>
      <td class="phone">${d.phone || '—'}</td>
      <td class="email">${d.email || '—'}</td>
      <td class="actions">
        <button class="btn-delete" onclick="event.stopPropagation(); openDeleteDoctorModal(${d.id})">${TRASH_SVG} Xóa</button>
      </td>
    </tr>
  `).join('');
}

// ═══════════════════════════════════════════════════════════════
// RENDER DOCTOR DETAIL
// ═══════════════════════════════════════════════════════════════

function renderDoctorDetail(doctorId) {
  let doctor = null;
  for (const kId in doctorData) {
    const found = doctorData[kId].find(d => d.id === doctorId);
    if (found) { doctor = found; break; }
  }
  if (!doctor) return;

  const khoa = khoaData.find(k => k.id === currentKhoaId);

  document.getElementById('detailName').textContent = doctor.name;
  document.getElementById('detailSub').textContent = `${doctor.chucVu} • ${doctor.namKN} năm kinh nghiệm`;
  document.getElementById('breadKhoa2').textContent = 'Khoa ' + (khoa ? khoa.ten : '');
  document.getElementById('breadBacSi').textContent = doctor.name;
  document.getElementById('topbarTitle').textContent = doctor.name;

  document.getElementById('detailInfoGrid').innerHTML = `
    <div><div class="info-label">Mã bác sĩ</div><div class="info-value">${doctor.maBacSi}</div></div>
    <div><div class="info-label">Họ và tên</div><div class="info-value">${doctor.name}</div></div>
    <div><div class="info-label">Giới tính</div><div class="info-value">${doctor.gioiTinh}</div></div>
    <div><div class="info-label">Ngày sinh</div><div class="info-value">${doctor.ngaySinh}</div></div>
    <div><div class="info-label">Số điện thoại</div><div class="info-value">${doctor.phone}</div></div>
    <div><div class="info-label">Email</div><div class="info-value">${doctor.email}</div></div>
    <div><div class="info-label">Khoa</div><div class="info-value">${khoa ? 'Khoa ' + khoa.ten : '—'}</div></div>
    <div><div class="info-label">Chuyên khoa</div><div class="info-value">${doctor.specialty}</div></div>
    <div><div class="info-label">Chức danh</div><div class="info-value">${doctor.chucVu}</div></div>
    <div><div class="info-label">Số năm kinh nghiệm</div><div class="info-value">${doctor.namKN} năm</div></div>
    <div><div class="info-label">Lịch làm việc</div><div class="info-value">Thứ 2 – Thứ 6</div></div>
  `;

  document.getElementById('detailSupp').innerHTML = `
    <div><div class="supp-label">Địa chỉ</div><div class="supp-value">${doctor.diaChi}</div></div>
    <div><div class="supp-label">Mô tả kinh nghiệm</div><div class="supp-value">${doctor.moTa}</div></div>
  `;

  renderWorkHoursDisplay();
}

// ═══════════════════════════════════════════════════════════════
// CALENDAR DATEPICKER
// ═══════════════════════════════════════════════════════════════

function minToStr(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h}:${m.toString().padStart(2,'0')}`;
}

let calViewYear, calViewMonth; // currently displayed month
let popupDateKey = null; // 'YYYY-MM-DD' of open day

const VI_MONTHS = ['Tháng 1','Tháng 2','Tháng 3','Tháng 4','Tháng 5','Tháng 6','Tháng 7','Tháng 8','Tháng 9','Tháng 10','Tháng 11','Tháng 12'];
const DOW_LABELS = ['CN','T2','T3','T4','T5','T6','T7'];
const DOW_SHORT  = ['CN','T2','T3','T4','T5','T6','T7'];

function renderCalendarForDoctor() {
  if (!calViewYear) {
    const now = new Date();
    calViewYear  = now.getFullYear();
    calViewMonth = now.getMonth();
  }
  renderCalendar();
}

function renderCalendar() {
  const today = new Date();
  const y = calViewYear, m = calViewMonth;
  const firstDay = new Date(y, m, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(y, m + 1, 0).getDate();

  // Build saved schedules list for current doctor
  const EDIT_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`;
  const DOW_FULL = ['CN','T2','T3','T4','T5','T6','T7'];
  const MO_SHORT = ['Th1','Th2','Th3','Th4','Th5','Th6','Th7','Th8','Th9','Th10','Th11','Th12'];

  let savedHtml = '';
  const schedEntries = (doctorSchedules[currentDoctorId] && Object.keys(doctorSchedules[currentDoctorId])) || [];
  if (schedEntries.length > 0) {
    const sorted = [...schedEntries].sort();
    savedHtml = `<div class="saved-schedules">`;
    sorted.forEach(key => {
      const [sy, smo, sd] = key.split('-').map(Number);
      const dateObj = new Date(sy, smo-1, sd);
      const dow = DOW_FULL[dateObj.getDay()];
      const sched = doctorSchedules[currentDoctorId][key];
      const morningStr = minToStr(sched.morning.start) + ' – ' + minToStr(sched.morning.end);
      const afternoonStr = minToStr(sched.afternoon.start) + ' – ' + minToStr(sched.afternoon.end);
      savedHtml += `
        <div class="saved-schedule-row">
          <div class="saved-schedule-info">
            <div class="saved-schedule-date">${dow}, ${sd}/${smo}/${sy}</div>
            <div class="saved-schedule-times">
              <span class="saved-schedule-badge">Buổi sáng: ${morningStr}</span>
              <span class="saved-schedule-badge">Buổi chiều: ${afternoonStr}</span>
            </div>
          </div>
          <button class="btn-edit-sched" onclick="openDaySchedule('${key}')">${EDIT_SVG} Chỉnh sửa</button>
        </div>`;
    });
    savedHtml += `</div>`;
  } else {
    savedHtml = `<div class="cal-no-schedule">Chưa có lịch làm việc nào được lưu. Chọn ngày trên lịch để thêm lịch.</div>`;
  }

  let html = savedHtml + `
    <div class="cal-nav">
      <button class="cal-nav-btn" onclick="calPrev()">&#8249;</button>
      <span class="cal-nav-title">${VI_MONTHS[m]} ${y}</span>
      <button class="cal-nav-btn" onclick="calNext()">&#8250;</button>
    </div>
    <div class="cal-grid">
      ${DOW_LABELS.map(d => `<div class="cal-dow">${d}</div>`).join('')}
  `;

  for (let i = 0; i < firstDay; i++) html += `<div class="cal-day cal-empty"></div>`;

  for (let d = 1; d <= daysInMonth; d++) {
    const dateObj = new Date(y, m, d);
    const key = dateKey(y, m + 1, d);
    const isToday = sameDay(dateObj, today);
    const isPast  = dateObj < new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const hasSchedule = !!(doctorSchedules[currentDoctorId] && doctorSchedules[currentDoctorId][key]);
    const isSelected = (key === popupDateKey);

    let cls = 'cal-day';
    if (isPast) cls += ' cal-past';
    if (isToday) cls += ' cal-today';
    if (hasSchedule) cls += ' cal-has-schedule';
    if (isSelected) cls += ' cal-selected';

    const click = isPast ? '' : `onclick="openDaySchedule('${key}')"`;
    html += `<div class="${cls}" ${click}>${d}</div>`;
  }
  html += `</div>`;

  const widget = document.getElementById('calendarWidget');
  if (widget) widget.innerHTML = html;
}

function dateKey(y, m, d) {
  return `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
}

function sameDay(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function calPrev() {
  calViewMonth--;
  if (calViewMonth < 0) { calViewMonth = 11; calViewYear--; }
  renderCalendar();
}

function calNext() {
  calViewMonth++;
  if (calViewMonth > 11) { calViewMonth = 0; calViewYear++; }
  renderCalendar();
}

// ═══════════════════════════════════════════════════════════════
// SCHEDULE POPUP
// ═══════════════════════════════════════════════════════════════

const DOW_CHIP_LABELS = ['T2','T3','T4','T5','T6'];
// active days in repeat chips (indices 0=Sun..6=Sat)
let repeatActiveDays = new Set();

function openDaySchedule(key) {
  popupDateKey = key;
  const [y, mo, d] = key.split('-').map(Number);
  const dateObj = new Date(y, mo - 1, d);
  const dowIndex = dateObj.getDay(); // 0=Sun
  const dowNames = ['Chủ nhật','Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7'];
  const moNames  = ['tháng 1','tháng 2','tháng 3','tháng 4','tháng 5','tháng 6','tháng 7','tháng 8','tháng 9','tháng 10','tháng 11','tháng 12'];

  document.getElementById('schedPopupTitle').textContent = `Lịch làm việc – ${dowNames[dowIndex]}, ${d} ${moNames[mo-1]} ${y}`;
  document.getElementById('schedPopupSub').textContent = 'Kéo thanh để điều chỉnh khung giờ';

  // Init repeat chips — default = that day of week
  repeatActiveDays = new Set([dowIndex]);
  renderRepeatChips();

  // Reset ends
  document.querySelector('input[name=endsOption][value=never]').checked = true;
  document.getElementById('endsDateInput').disabled = true;
  document.getElementById('endsDateInput').value = '';

  // Render timeline in popup
  renderPopupTimeline(key);

  document.getElementById('schedPopup').classList.add('open');
  renderCalendar(); // re-render to show selected
}

function closeSchedPopup() {
  popupDateKey = null;
  document.getElementById('schedPopup').classList.remove('open');
  renderCalendar();
}

function renderRepeatChips() {
  const container = document.getElementById('repeatChips');
  container.innerHTML = DOW_CHIP_LABELS.map((label, i) =>
    `<button class="dow-chip${repeatActiveDays.has(i) ? ' active' : ''}" onclick="toggleRepeatDay(${i})">${label}</button>`
  ).join('');
}

function toggleRepeatDay(i) {
  if (repeatActiveDays.has(i)) {
    if (repeatActiveDays.size > 1) repeatActiveDays.delete(i);
  } else {
    repeatActiveDays.add(i);
  }
  renderRepeatChips();
}

function onEndsChange(radio) {
  const endsInput = document.getElementById('endsDateInput');
  endsInput.disabled = (radio.value !== 'on');
  if (radio.value === 'on' && !endsInput.value) {
    // Default end date: 1 month from selected day
    const [y, mo, d] = popupDateKey.split('-').map(Number);
    const endDate = new Date(y, mo - 1 + 1, d);
    endsInput.value = dateKey(endDate.getFullYear(), endDate.getMonth() + 1, endDate.getDate());
  }
}

function saveSchedPopup() {
  if (!popupDateKey || !currentDoctorId) return;
  if (!doctorSchedules[currentDoctorId]) doctorSchedules[currentDoctorId] = {};
  if (!doctorSchedules[currentDoctorId][popupDateKey]) {
    doctorSchedules[currentDoctorId][popupDateKey] = getDefaultSchedule();
  }
  // Sync work hours display với schedule đã lưu
  const saved = doctorSchedules[currentDoctorId][popupDateKey];
  if (doctorWorkHours && currentDoctorId) {
    doctorWorkHours[currentDoctorId] = {
      morning: { start: minToStr(saved.morning.start), end: minToStr(saved.morning.end) },
      afternoon: { start: minToStr(saved.afternoon.start), end: minToStr(saved.afternoon.end) }
    };
  }
  closeSchedPopup();
  showToast('Đã lưu lịch làm việc thành công!');
  renderWorkHoursDisplay();
  renderCalendar();
}

// ═══════════════════════════════════════════════════════════════
// TIMELINE IN POPUP (reused logic, scoped to popup container)
// ═══════════════════════════════════════════════════════════════

function renderPopupTimeline(dayKey) {
  if (!doctorSchedules[currentDoctorId]) doctorSchedules[currentDoctorId] = {};
  if (!doctorSchedules[currentDoctorId][dayKey]) {
    doctorSchedules[currentDoctorId][dayKey] = getDefaultSchedule();
  }
  const sched = doctorSchedules[currentDoctorId][dayKey];
  const container = document.getElementById('popupWorkScheduleContainer');

  container.innerHTML = `
    <div>
      <div style="margin-bottom:20px;">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
          <span style="font-size:13px;font-weight:600;color:var(--text);">Buổi sáng</span>
          <span id="popup-label-morning" style="font-size:13px;font-weight:700;color:var(--blue);background:var(--blue-light);padding:2px 10px;border-radius:20px;">${minToStr(sched.morning.start)} – ${minToStr(sched.morning.end)}</span>
        </div>
        <div style="position:relative;padding-bottom:22px;">
          <div id="popup-timeline-morning" class="timeline-track"></div>
          <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--muted);margin-top:6px;padding:0 1px;">
            <span>6:00</span><span>7:00</span><span>8:00</span><span>9:00</span><span>10:00</span><span>11:00</span><span>12:00</span>
          </div>
        </div>
      </div>
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
          <span style="font-size:13px;font-weight:600;color:var(--text);">Buổi chiều</span>
          <span id="popup-label-afternoon" style="font-size:13px;font-weight:700;color:var(--blue);background:var(--blue-light);padding:2px 10px;border-radius:20px;">${minToStr(sched.afternoon.start)} – ${minToStr(sched.afternoon.end)}</span>
        </div>
        <div style="position:relative;padding-bottom:22px;">
          <div id="popup-timeline-afternoon" class="timeline-track"></div>
          <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--muted);margin-top:6px;padding:0 1px;">
            <span>12:00</span><span>13:00</span><span>14:00</span><span>15:00</span><span>16:00</span><span>17:00</span><span>18:00</span>
          </div>
        </div>
      </div>
    </div>
  `;

  const sessions = {
    morning:   { startBase: 6*60,  totalMins: 6*60, startMin: sched.morning.start,   endMin: sched.morning.end   },
    afternoon: { startBase: 12*60, totalMins: 6*60, startMin: sched.afternoon.start, endMin: sched.afternoon.end }
  };

  ['morning','afternoon'].forEach(session => {
    buildPopupTimeline(
      document.getElementById(`popup-timeline-${session}`),
      `popup-label-${session}`,
      session, dayKey, sessions[session]
    );
  });
}

function buildPopupTimeline(track, labelId, session, dayKey, cfg) {
  track.innerHTML = '';
  const { startBase, totalMins } = cfg;

  const bg = document.createElement('div');
  bg.className = 'timeline-bg';
  track.appendChild(bg);

  const bar = document.createElement('div');
  bar.className = 'timeline-bar';
  track.appendChild(bar);

  const handleL = document.createElement('div');
  handleL.className = 'timeline-handle handle-left';
  track.appendChild(handleL);

  const handleR = document.createElement('div');
  handleR.className = 'timeline-handle handle-right';
  track.appendChild(handleR);

  function getPercent(min) { return ((min - startBase) / totalMins) * 100; }

  function update(startMin, endMin) {
    const s = getPercent(startMin), e = getPercent(endMin);
    bar.style.left = s + '%';
    bar.style.width = (e - s) + '%';
    handleL.style.left = s + '%';
    handleR.style.left = e + '%';
    const lbl = document.getElementById(labelId);
    if (lbl) lbl.textContent = minToStr(startMin) + ' – ' + minToStr(endMin);
    const daySchedules = doctorSchedules[currentDoctorId];
    if (daySchedules && daySchedules[dayKey]) {
      daySchedules[dayKey][session].start = startMin;
      daySchedules[dayKey][session].end = endMin;
    }
  }

  const initSched = doctorSchedules[currentDoctorId][dayKey];
  update(initSched[session].start, initSched[session].end);

  function makeDrag(type) {
    return function(eDown) {
      eDown.preventDefault();
      eDown.stopPropagation();
      const trackRect = track.getBoundingClientRect();
      const startX = eDown.clientX !== undefined ? eDown.clientX : eDown.touches[0].clientX;
      const snapMin = 30;
      const cur = doctorSchedules[currentDoctorId][dayKey];
      const initStart = cur[session].start;
      const initEnd   = cur[session].end;

      function onMove(eMove) {
        const clientX = eMove.clientX !== undefined ? eMove.clientX : eMove.touches[0].clientX;
        const dx = clientX - startX;
        const dPct = (dx / trackRect.width) * 100;
        const dMin = Math.round((dPct / 100) * totalMins / snapMin) * snapMin;
        let newStart = initStart, newEnd = initEnd;
        if (type === 'L') {
          newStart = Math.max(startBase, Math.min(initStart + dMin, initEnd - snapMin));
        } else if (type === 'R') {
          newEnd = Math.max(initStart + snapMin, Math.min(initEnd + dMin, startBase + totalMins));
        } else {
          const dur = initEnd - initStart;
          newStart = Math.max(startBase, Math.min(initStart + dMin, startBase + totalMins - dur));
          newEnd = newStart + dur;
        }
        update(newStart, newEnd);
      }

      function onUp() {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
        document.removeEventListener('touchmove', onMove);
        document.removeEventListener('touchend', onUp);
      }
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
      document.addEventListener('touchmove', onMove, { passive: false });
      document.addEventListener('touchend', onUp);
    };
  }

  handleL.addEventListener('mousedown', makeDrag('L'));
  handleL.addEventListener('touchstart', makeDrag('L'), { passive: false });
  handleR.addEventListener('mousedown', makeDrag('R'));
  handleR.addEventListener('touchstart', makeDrag('R'), { passive: false });
  bar.addEventListener('mousedown', makeDrag('BAR'));
  bar.addEventListener('touchstart', makeDrag('BAR'), { passive: false });
}

function saveWorkSchedule() {
  showToast('Đã lưu khung giờ làm việc thành công!');
}

// ═══════════════════════════════════════════════════════════════
// THÊM KHOA
// ═══════════════════════════════════════════════════════════════

function openAddKhoaModal() {
  ['inputTenKhoa','inputMaKhoa','inputTruongKhoa','inputSoBacSi'].forEach(id => {
    document.getElementById(id).value = '';
    document.getElementById(id).classList.remove('error');
  });
  document.getElementById('modalAddKhoa').classList.add('open');
  setTimeout(() => document.getElementById('inputTenKhoa').focus(), 150);
}

function addKhoa() {
  const ten = document.getElementById('inputTenKhoa').value.trim();
  const ma  = document.getElementById('inputMaKhoa').value.trim();
  let hasError = false;
  if (!ten) { document.getElementById('inputTenKhoa').classList.add('error'); hasError = true; }
  if (!ma)  { document.getElementById('inputMaKhoa').classList.add('error');  hasError = true; }
  if (hasError) return;

  const truong = document.getElementById('inputTruongKhoa').value.trim();
  const newId = ++khoaIdCounter;
  khoaData.push({ id: newId, ma, ten, truong, soBacSi: 0 });
  doctorData[newId] = [];
  renderKhoaTable();
  closeModal('modalAddKhoa');
  showToast(`Đã thêm khoa ${ten} thành công!`);
}

// ═══════════════════════════════════════════════════════════════
// XÓA KHOA
// ═══════════════════════════════════════════════════════════════

function openDeleteKhoaModal(khoaId) {
  rowKhoaToDelete = khoaId;
  const khoa = khoaData.find(k => k.id === khoaId);
  document.getElementById('deleteKhoaName').textContent = khoa ? khoa.ten : '';
  document.getElementById('deleteKhoaModal').classList.add('open');
}

function confirmDeleteKhoa() {
  if (!rowKhoaToDelete) return;
  const khoa = khoaData.find(k => k.id === rowKhoaToDelete);
  khoaData = khoaData.filter(k => k.id !== rowKhoaToDelete);
  delete doctorData[rowKhoaToDelete];
  rowKhoaToDelete = null;
  renderKhoaTable();
  closeModal('deleteKhoaModal');
  showToast(`Đã xóa khoa ${khoa ? khoa.ten : ''} khỏi danh sách.`);
}

// ═══════════════════════════════════════════════════════════════
// THÊM BÁC SĨ
// ═══════════════════════════════════════════════════════════════

function openAddDoctorModal() {
  ['inputName','inputMaBacSi','inputNgaySinh','inputPhone','inputEmail','inputNamKN','inputDiaChi','inputMoTa'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.value = ''; el.classList.remove('error'); }
  });
  ['inputSpecialty','inputGioiTinh','inputChucVu'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.value = ''; el.classList.remove('error'); }
  });
  document.getElementById('modalAddDoctor').classList.add('open');
  hideNgaySinhError();
  setTimeout(() => document.getElementById('inputName').focus(), 150);
}

function showNgaySinhError(msg) {
  const el = document.getElementById('ngaySinhError');
  if (el) { el.textContent = msg; el.style.display = 'block'; }
}
function hideNgaySinhError() {
  const el = document.getElementById('ngaySinhError');
  if (el) { el.textContent = ''; el.style.display = 'none'; }
}

function addDoctor() {
  const name      = document.getElementById('inputName').value.trim();
  const maBacSi   = document.getElementById('inputMaBacSi').value.trim();
  const ngaySinh  = document.getElementById('inputNgaySinh').value.trim();
  const gioiTinh  = document.getElementById('inputGioiTinh').value;
  const phone     = document.getElementById('inputPhone').value.trim();
  const email     = document.getElementById('inputEmail').value.trim();
  const specialty = document.getElementById('inputSpecialty').value;
  const chucVu    = document.getElementById('inputChucVu').value;
  const namKN     = document.getElementById('inputNamKN').value.trim();
  const diaChi    = document.getElementById('inputDiaChi').value.trim();
  const moTa      = document.getElementById('inputMoTa').value.trim();

  let hasError = false;
  const required = [
    ['inputName', name], ['inputMaBacSi', maBacSi], ['inputNgaySinh', ngaySinh],
    ['inputGioiTinh', gioiTinh], ['inputPhone', phone], ['inputEmail', email],
    ['inputSpecialty', specialty], ['inputChucVu', chucVu],
    ['inputNamKN', namKN], ['inputDiaChi', diaChi], ['inputMoTa', moTa]
  ];
  required.forEach(([id, val]) => {
    if (!val) { document.getElementById(id).classList.add('error'); hasError = true; }
  });
  if (hasError) return;

  // Validate số điện thoại đúng 10 chữ số
  if (!/^\d{10}$/.test(phone)) {
    const phoneEl = document.getElementById('inputPhone');
    phoneEl.classList.add('error');
    phoneEl.focus();
    return;
  }

  // Kiểm tra ràng buộc ngày sinh: bác sĩ phải đủ 25 tuổi trở lên
  const parts = ngaySinh.split('/');
  let ngaySinhValid = false;
  let ngaySinhDu25 = false;
  if (parts.length === 3) {
    const d = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10);
    const y = parseInt(parts[2], 10);
    const birthDate = new Date(y, m - 1, d);
    if (!isNaN(birthDate.getTime()) && birthDate.getFullYear() === y && birthDate.getMonth() === m - 1 && birthDate.getDate() === d) {
      ngaySinhValid = true;
      const today = new Date();
      const limit = new Date(today.getFullYear() - 25, today.getMonth(), today.getDate());
      if (birthDate <= limit) ngaySinhDu25 = true;
    }
  }
  if (!ngaySinhValid || !ngaySinhDu25) {
    document.getElementById('inputNgaySinh').classList.add('error');
    const errMsg = !ngaySinhValid
      ? 'Ngày sinh không hợp lệ. Vui lòng nhập đúng định dạng DD/MM/YYYY.'
      : 'Bác sĩ phải đủ 25 tuổi trở lên!';
    showNgaySinhError(errMsg);
    return;
  }
  hideNgaySinhError();

  const newDoc = {
    id: ++doctorIdCounter,
    name, specialty, phone, email, chucVu,
    namKN: parseInt(namKN) || 0,
    ngaySinh, gioiTinh,
    maBacSi,
    lichLamViec: 'T2, T3, T4, T5, T6',
    diaChi, moTa
  };
  if (!doctorData[currentKhoaId]) doctorData[currentKhoaId] = [];
  doctorData[currentKhoaId].push(newDoc);
  renderDoctorTable(currentKhoaId);
  closeModal('modalAddDoctor');
  showToast(`Đã thêm ${name} thành công!`);
}

// ═══════════════════════════════════════════════════════════════
// XÓA BÁC SĨ
// ═══════════════════════════════════════════════════════════════

function openDeleteDoctorModal(docId) {
  rowDoctorToDelete = docId;
  let doctor = null;
  for (const kId in doctorData) {
    const found = doctorData[kId].find(d => d.id === docId);
    if (found) { doctor = found; break; }
  }
  document.getElementById('deleteDoctorName').textContent = doctor ? doctor.name : '';
  document.getElementById('deleteDoctorModal').classList.add('open');
}

function confirmDeleteDoctor() {
  if (!rowDoctorToDelete) return;
  let name = '';
  for (const kId in doctorData) {
    const doc = doctorData[kId].find(d => d.id === rowDoctorToDelete);
    if (doc) { name = doc.name; doctorData[kId] = doctorData[kId].filter(d => d.id !== rowDoctorToDelete); break; }
  }
  rowDoctorToDelete = null;
  renderDoctorTable(currentKhoaId);
  closeModal('deleteDoctorModal');
  showToast(`Đã xóa ${name} khỏi danh sách.`);
}

// ═══════════════════════════════════════════════════════════════
// CHỈNH SỬA BÁC SĨ
// ═══════════════════════════════════════════════════════════════

function openEditModal() {
  let doctor = null;
  for (const kId in doctorData) {
    const found = doctorData[kId].find(d => d.id === currentDoctorId);
    if (found) { doctor = found; break; }
  }
  if (!doctor) return;
  document.getElementById('editName').value      = doctor.name;
  document.getElementById('editPhone').value     = doctor.phone;
  document.getElementById('editSpecialty').value = doctor.specialty;
  document.getElementById('editChucVu').value    = doctor.chucVu;
  document.getElementById('editDesc').value      = doctor.moTa;
  document.getElementById('editDoctorSubtitle').textContent = 'Cập nhật thông tin ' + doctor.name;
  document.getElementById('modalEditDoctor').classList.add('open');
}

function saveEdit() {
  const editPhoneVal = document.getElementById('editPhone').value.trim();
  if (!/^\d{10}$/.test(editPhoneVal)) {
    const el = document.getElementById('editPhone');
    el.classList.add('error');
    el.focus();
    return;
  }
  for (const kId in doctorData) {
    const doc = doctorData[kId].find(d => d.id === currentDoctorId);
    if (doc) {
      doc.name      = document.getElementById('editName').value.trim() || doc.name;
      doc.phone     = document.getElementById('editPhone').value.trim();
      doc.specialty = document.getElementById('editSpecialty').value;
      doc.chucVu    = document.getElementById('editChucVu').value;
      doc.moTa      = document.getElementById('editDesc').value.trim();
      break;
    }
  }
  closeModal('modalEditDoctor');
  renderDoctorDetail(currentDoctorId);
  showToast('Cập nhật thông tin thành công!');
}

// ═══════════════════════════════════════════════════════════════
// SEARCH
// ═══════════════════════════════════════════════════════════════

function handleSearch() {
  const q = document.getElementById('searchInput').value.toLowerCase();
  const view = document.querySelector('.view.active').id;
  if (view === 'viewKhoa') {
    document.querySelectorAll('#khoaTableBody tr').forEach(tr => {
      tr.style.display = tr.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  } else if (view === 'viewBacSi') {
    document.querySelectorAll('#doctorTableBody tr').forEach(tr => {
      tr.style.display = tr.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  }
}

// ═══════════════════════════════════════════════════════════════
// MODAL HELPERS
// ═══════════════════════════════════════════════════════════════

function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// Đóng modal khi click ra ngoài
document.querySelectorAll('.modal-overlay, .sched-popup-overlay').forEach(o => {
  o.addEventListener('click', e => {
    if (e.target === o) {
      o.classList.remove('open');
      if (o.id === 'schedPopup') { popupDateKey = null; renderCalendar(); }
    }
  });
});

// Xóa lỗi khi nhập
['inputTenKhoa','inputMaKhoa','inputName','inputSpecialty','inputMaBacSi','inputNgaySinh','inputGioiTinh','inputPhone','inputEmail','inputNamKN','inputDiaChi','inputMoTa','inputChucVu'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', function(){
    this.classList.remove('error');
    if (id === 'inputNgaySinh') hideNgaySinhError();
  });
  if (el && el.tagName === 'SELECT') el.addEventListener('change', function(){ this.classList.remove('error'); });
});

// ── Số điện thoại: chỉ nhận đúng 10 chữ số (inputPhone + editPhone) ──────────
['inputPhone', 'editPhone'].forEach(function(phoneId) {
  const el = document.getElementById(phoneId);
  if (!el) return;
  el.addEventListener('input', function() {
    this.value = this.value.replace(/\D/g, '').slice(0, 10);
    this.classList.remove('error');
    const errEl = document.getElementById(phoneId + 'Error');
    if (errEl) errEl.style.display = 'none';
    this.style.borderColor = '';
  });
  el.addEventListener('keydown', function(e) {
    const allowed = ['Backspace','Delete','Tab','ArrowLeft','ArrowRight','Home','End'];
    if (allowed.includes(e.key)) return;
    if ((e.ctrlKey || e.metaKey) && ['a','c','v','x'].includes(e.key.toLowerCase())) return;
    if (!/^\d$/.test(e.key)) e.preventDefault();
  });
});

// ═══════════════════════════════════════════════════════════════
// TOAST
// ═══════════════════════════════════════════════════════════════

function showToast(msg) {
  const t = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3500);
}

function hideToast() {
  document.getElementById('toast').classList.remove('show');
  clearTimeout(toastTimer);
}

// ═══════════════════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════════════════
renderKhoaTable();
