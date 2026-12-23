const { Op } = require('sequelize');
const { Pengguna, RefreshToken, Motor, Pesanan, Ulasan } = require('../models');

const atribut = ['id', 'nama', 'email', 'no_wa', 'status_akun', 'created_at'];
const mirip = (teks) => ({ [Op.iLike]: `%${teks}%` });
// Hanya akun penyewa: akun admin tidak bisa diblokir atau dihapus
const cariPenyewa = (id) => Pengguna.findOne({ where: { id, role: 'PENYEWA' }, attributes: atribut });
const tidakAda = (res) => res.status(404).json({ message: 'Penyewa tidak ditemukan' });

exports.dashboard = async (req, res) => {
  const [tersedia, disewa, nonaktif, penyewa, pesanan, ulasan] = await Promise.all([
    Motor.count({ where: { status: 'TERSEDIA' } }),
    Motor.count({ where: { status: 'DISEWA' } }),
    Motor.count({ where: { status: 'NONAKTIF' } }),
    Pengguna.count({ where: { role: 'PENYEWA' } }),
    Pesanan.count(),
    Ulasan.count(),
  ]);
  res.json({ motor: { tersedia, disewa, nonaktif }, penyewa, pesanan, ulasan });
};

exports.daftarPengguna = async (req, res) => {
  const { cari } = req.valid;
  const where = { role: 'PENYEWA' };
  if (cari) where[Op.or] = [{ nama: mirip(cari) }, { email: mirip(cari) }];
  res.json(await Pengguna.findAll({ where, attributes: atribut, order: [['id', 'DESC']] }));
};

exports.detailPengguna = async (req, res) => {
  const user = await cariPenyewa(req.params.id);
  if (!user) return tidakAda(res);
  res.json(user);
};

exports.ubahStatus = async (req, res) => {
  const user = await cariPenyewa(req.params.id);
  if (!user) return tidakAda(res);
  await user.update({ status_akun: req.valid.status_akun });
  if (user.status_akun === 'DIBLOKIR') {
    await RefreshToken.update({ revoked: true }, { where: { pengguna_id: user.id } });
  }
  res.json(user);
};

exports.hapusPengguna = async (req, res) => {
  const user = await cariPenyewa(req.params.id);
  if (!user) return tidakAda(res);
  await user.destroy(); // favorit, ulasan, pesanan, dan token ikut terhapus
  res.status(204).end();
};

exports.daftarPesanan = async (req, res) => {
  const { penyewa, motor, status, dari, sampai } = req.valid;
  const where = {};
  if (status) where.status = status;
  if (dari || sampai) {
    where.tanggal_mulai = { [Op.between]: [dari || '1000-01-01', sampai || '9999-12-31'] };
  }
  res.json(await Pesanan.findAll({
    where,
    include: [
      { model: Pengguna, attributes: ['nama'], ...(penyewa && { where: { nama: mirip(penyewa) } }) },
      { model: Motor, attributes: ['nama'], ...(motor && { where: { nama: mirip(motor) } }) },
    ],
    order: [['id', 'DESC']],
  }));
};