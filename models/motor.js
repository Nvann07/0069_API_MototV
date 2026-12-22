const { DataTypes: T } = require('sequelize');
const db = require('../config/database');

module.exports = db.define('Motor', {
  nama: { type: T.STRING(100), allowNull: false },
  merek: { type: T.STRING(50), allowNull: false },
  tipe: { type: T.ENUM('matic', 'bebek', 'sport'), allowNull: false },
  tahun: { type: T.INTEGER, allowNull: false },
  cc: { type: T.INTEGER, allowNull: false },
  transmisi: { type: T.STRING(20), allowNull: false },
  warna: { type: T.STRING(30), allowNull: false },
  deskripsi: { type: T.TEXT, allowNull: false, defaultValue: '' },
  lokasi: { type: T.STRING(200), allowNull: false },
  harga_per_hari: { type: T.INTEGER, allowNull: false, validate: { min: 1 } },
  foto_path: T.STRING,
  status: { type: T.ENUM('TERSEDIA', 'DISEWA', 'NONAKTIF'), allowNull: false, defaultValue: 'TERSEDIA' },
  status_updated_at: { type: T.DATE, allowNull: false, defaultValue: T.NOW },
}, { tableName: 'motor', createdAt: 'created_at', updatedAt: false });