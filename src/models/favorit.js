const { DataTypes: T } = require('sequelize');
const db = require('../config/database');

module.exports = db.define('Favorit', {
  catatan: { type: T.TEXT, allowNull: false, defaultValue: '' },
  label: { type: T.STRING(50), allowNull: false, defaultValue: '' },
}, {
  tableName: 'favorit', timestamps: false,
  indexes: [{ unique: true, fields: ['pengguna_id', 'motor_id'] }],
});