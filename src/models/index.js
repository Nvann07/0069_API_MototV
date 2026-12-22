const sequelize = require('../config/database');
const Pengguna = require('./pengguna');
const RefreshToken = require('./refreshToken');
const Pemilik = require('./pemilik');
const Motor = require('./motor');
const Pesanan = require('./pesanan');
const Favorit = require('./favorit');
const Ulasan = require('./ulasan');

const relasi = (induk, anak, kolom, onDelete = 'CASCADE') => {
  const foreignKey = { name: kolom, allowNull: false };
  induk.hasMany(anak, { foreignKey, onDelete });
  anak.belongsTo(induk, { foreignKey, onDelete });
};

relasi(Pengguna, RefreshToken, 'pengguna_id');
relasi(Pengguna, Pesanan, 'pengguna_id');
relasi(Pengguna, Favorit, 'pengguna_id');
relasi(Pengguna, Ulasan, 'pengguna_id');
relasi(Pemilik, Motor, 'pemilik_id', 'RESTRICT');
relasi(Motor, Pesanan, 'motor_id', 'RESTRICT');
relasi(Motor, Favorit, 'motor_id');
relasi(Motor, Ulasan, 'motor_id');

module.exports = { sequelize, Pengguna, RefreshToken, Pemilik, Motor, Pesanan, Favorit, Ulasan };