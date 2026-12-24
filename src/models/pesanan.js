const { DataTypes: T } = require('sequelize');
const db = require('../config/database');

module.exports = db.define('Pesanan', {
  tanggal_mulai: { type: T.DATEONLY, allowNull: false },
  durasi_hari: { type: T.INTEGER, allowNull: false, validate: { min: 1 } },
  alamat_antar: { type: T.TEXT, allowNull: false },
  catatan: { type: T.TEXT, allowNull: false, defaultValue: '' },
  estimasi_harga: { type: T.INTEGER, allowNull: false },
  status: { type: T.ENUM('DRAFT', 'TERKIRIM'), allowNull: false, defaultValue: 'DRAFT' },
  sent_at: T.DATE,
}, { tableName: 'pesanan', createdAt: 'created_at', updatedAt: false });