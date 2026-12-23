const { Op } = require('sequelize');
const { sequelize, Motor, Pemilik, Ulasan, Pengguna } = require('../models');

const rating = [
  sequelize.literal('(SELECT COALESCE(ROUND(AVG(rating), 1), 0)::float FROM ulasan WHERE ulasan.motor_id = "Motor".id)'),
  'rating',
];
const urutan = {
  termurah: ['harga_per_hari', 'ASC'],
  termahal: ['harga_per_hari', 'DESC'],
  rating: [sequelize.literal('rating'), 'DESC'],
  terbaru: ['created_at', 'DESC'],
};

exports.daftar = async (req, res) => {
  const { cari, merek, tipe, status, harga_min, harga_max, urut, page, limit } = req.valid;

  // Motor NONAKTIF tidak pernah ditampilkan
  const where = { status: status || ['TERSEDIA', 'DISEWA'] };
  if (cari) where[Op.or] = [{ nama: { [Op.iLike]: `%${cari}%` } }, { merek: { [Op.iLike]: `%${cari}%` } }];
  if (merek) where.merek = { [Op.iLike]: merek };
  if (tipe) where.tipe = tipe;
  if (harga_min !== undefined || harga_max !== undefined) {
    where.harga_per_hari = { [Op.between]: [harga_min ?? 0, harga_max ?? 2147483647] };
  }

  const { rows, count } = await Motor.findAndCountAll({
    where,
    attributes: ['id', 'nama', 'merek', 'tipe', 'harga_per_hari', 'status', 'foto_path', rating],
    order: [urutan[urut], ['id', 'DESC']],
    limit,
    offset: (page - 1) * limit,
  });
  res.json({ page, limit, total: count, data: rows });
};

exports.detail = async (req, res) => {
  const motor = await Motor.findOne({
    where: { id: req.params.id, status: ['TERSEDIA', 'DISEWA'] },
    attributes: { include: [rating] },
    include: [
      { model: Pemilik, attributes: ['nama'] }, // nomor WA tidak dikirim
      {
        model: Ulasan,
        attributes: ['id', 'rating', 'komentar'],
        include: { model: Pengguna, attributes: ['nama'] },
      },
    ],
  });
  if (!motor) return res.status(404).json({ message: 'Motor tidak ditemukan' });
  res.json({ ...motor.toJSON(), peringatan: 'Konfirmasikan status motor kepada pemilik.' });
};