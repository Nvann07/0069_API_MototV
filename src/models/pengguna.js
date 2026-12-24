const { DataTypes: T } = require('sequelize');
const db = require('../config/database');

module.exports = db.define('Pengguna', {
  nama: { type: T.STRING(100), allowNull: false },
  email: { type: T.STRING(150), allowNull: false, unique: true },
  no_wa: { type: T.STRING(20), allowNull: false, unique: true },
  password_hash: { type: T.STRING, allowNull: false },
  role: { type: T.ENUM('ADMIN', 'PENYEWA'), allowNull: false, defaultValue: 'PENYEWA' },
  status_akun: { type: T.ENUM('AKTIF', 'DIBLOKIR'), allowNull: false, defaultValue: 'AKTIF' },
  gagal_login: { type: T.INTEGER, allowNull: false, defaultValue: 0 },
  terkunci_sampai: T.DATE,
}, { tableName: 'pengguna', createdAt: 'created_at', updatedAt: false });