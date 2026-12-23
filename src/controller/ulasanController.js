const { Op } = require('sequelize');
const { Ulasan, Pesanan, Motor, Pengguna } = require('../models');

const tidakAda = (res) => res.status(404).json({ message: 'Ulasan tidak ditemukan' });

exports.daftar = async (req, res) => {
  const { motor_id, rating, cari } = req.valid;
  const where = {};
  if (motor_id) where.motor_id = motor_id;
  if (rating) where.rating = rating;
  if (cari) where.komentar = { [Op.iLike]: `%${cari}%` };
  res.json(await Ulasan.findAll({
    where,
    include: [
      { model: Pengguna, attributes: ['nama'] },
      { model: Motor, attributes: ['nama'] },
    ],
    order: [['id', 'DESC']],
  }));
};

exports.tambah = async (req, res) => {
  const pernahPesan = await Pesanan.count({
    where: { pengguna_id: req.user.id, motor_id: req.valid.motor_id, status: 'TERKIRIM' },
  });
  if (!pernahPesan) {
    return res.status(403).json({ message: 'Ulasan hanya untuk motor yang pesanannya sudah dikirim' });
  }
  res.status(201).json(await Ulasan.create({ ...req.valid, pengguna_id: req.user.id }));
};

exports.ubah = async (req, res) => {
  const ulasan = await Ulasan.findOne({ where: { id: req.params.id, pengguna_id: req.user.id } });
  if (!ulasan) return tidakAda(res);
  res.json(await ulasan.update(req.valid));
};

exports.hapus = async (req, res) => {
  const where = { id: req.params.id };
  // Admin boleh menghapus ulasan siapa pun (moderasi)
  if (req.user.role !== 'ADMIN') where.pengguna_id = req.user.id;
  if (!(await Ulasan.destroy({ where }))) return tidakAda(res);
  res.status(204).end();
};