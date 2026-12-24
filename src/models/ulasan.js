const { DataTypes: T } = require('sequelize');
const db = require('../config/database');

module.exports = db.define('Ulasan', {
  rating: { type: T.INTEGER, allowNull: false, validate: { min: 1, max: 5 } },
  komentar: { type: T.TEXT, allowNull: false },
}, {
  tableName: 'ulasan', createdAt: 'created_at', updatedAt: 'updated_at',
  indexes: [{ unique: true, fields: ['pengguna_id', 'motor_id'] }],
});