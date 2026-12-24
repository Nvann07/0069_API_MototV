const { DataTypes: T } = require('sequelize');
const db = require('../config/database');

module.exports = db.define('RefreshToken', {
  token_hash: { type: T.STRING, allowNull: false, unique: true },
  expires_at: { type: T.DATE, allowNull: false },
  revoked: { type: T.BOOLEAN, allowNull: false, defaultValue: false },
}, { tableName: 'refresh_token', timestamps: false });