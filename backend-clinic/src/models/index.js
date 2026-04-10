const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

/* =========================================================
    1. IMPORT CÁC MODELS ĐÃ CÓ FILE LẺ
   ========================================================= */
const Account = require('./Account');
const Role = require('./Role');
const Doctor = require('./Doctor');
const Department = require('./Department');
const UserInfo = require('./UserInfo');

/* =========================================================
    2. KHAI BÁO TRỰC TIẾP CÁC MODEL CHƯA CÓ FILE
   ========================================================= */

const Appointment = sequelize.define('Appointment', {
    ma_lich_hen: { type: DataTypes.STRING, primaryKey: true },
    ngay_kham: { type: DataTypes.DATEONLY },
    ma_trang_thai: { type: DataTypes.STRING },
    ma_tai_khoan: { type: DataTypes.STRING },
    ma_bac_si: { type: DataTypes.STRING },
    ngay_tao: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, { tableName: 'Lich_hen', timestamps: false });

const Schedule = sequelize.define('Schedule', {
    ma_lich_lam_viec: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    ngay_lam_viec: { type: DataTypes.DATEONLY },
    ma_bac_si: { type: DataTypes.STRING },
    ma_phong: { type: DataTypes.STRING }
}, { tableName: 'Lich_lam_viec', timestamps: false });

const WorkingConfig = sequelize.define('WorkingConfig', {
    ma_cau_hinh: { type: DataTypes.STRING, primaryKey: true },
    ma_bac_si: { type: DataTypes.STRING },
    trang_thai: { type: DataTypes.STRING } // Đã sửa thành STRING
}, { tableName: 'Cau_hinh_gio_lam_bac_si', timestamps: false });


/* =========================================================
    3. THIẾT LẬP QUAN HỆ (ASSOCIATIONS)
   ========================================================= */
Account.belongsTo(Role, { foreignKey: 'ma_vai_tro' });
Role.hasMany(Account, { foreignKey: 'ma_vai_tro' });

Account.hasOne(UserInfo, { foreignKey: 'ma_tai_khoan' });
UserInfo.belongsTo(Account, { foreignKey: 'ma_tai_khoan' });

Doctor.belongsTo(Department, { foreignKey: 'ma_khoa', as: 'Department' });
Department.hasMany(Doctor, { foreignKey: 'ma_khoa', as: 'Doctors' });
Department.belongsTo(Doctor, { foreignKey: 'ma_bac_si', as: 'Bac_si_TruongKhoa' });

Doctor.hasMany(Schedule, { foreignKey: 'ma_bac_si', as: 'Schedules' });
Schedule.belongsTo(Doctor, { foreignKey: 'ma_bac_si' });

Appointment.belongsTo(Doctor, { foreignKey: 'ma_bac_si', as: 'Doctor' });
Appointment.belongsTo(Account, { foreignKey: 'ma_tai_khoan', as: 'PatientAccount' });

Doctor.hasOne(WorkingConfig, { foreignKey: 'ma_bac_si', as: 'WorkingConfig' });
WorkingConfig.belongsTo(Doctor, { foreignKey: 'ma_bac_si' });


/* =========================================================
    4. XUẤT MODELS
   ========================================================= */
module.exports = {
    sequelize, 
    Account,
    Role,
    Doctor,
    Bac_si: Doctor,
    Department,
    Khoa: Department,
    UserInfo,
    Appointment,
    Lich_hen: Appointment,
    Schedule,
    Lich_lam_viec: Schedule,
    WorkingConfig
};