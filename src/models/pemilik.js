const { DataTypes: T } = require('sequelize');
const db = require('../config/database');

module.exports = db.define('Pemilik', {
  nama: { type: T.STRING(100), allowNull: false },
  no_wa: { type: T.STRING(20), allowNull: false },
  alamat: { type: T.TEXT, allowNull: false },
}, { tableName: 'pemilik', timestamps: false });