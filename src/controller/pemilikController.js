const { Op } = require('sequelize');
const { sequelize, Pemilik, Motor } = require('../models');

const tidakAda = (res) => res.status(404).json({ message: 'Pemilik tidak ditemukan' });

exports.daftar = async (req, res) => {
  const { cari } = req.query;
  const where = typeof cari === 'string' && cari
    ? { [Op.or]: [{ nama: { [Op.iLike]: `%${cari}%` } }, { no_wa: { [Op.iLike]: `%${cari}%` } }] }
    : {};
  const jumlah = sequelize.cast(sequelize.fn('COUNT', sequelize.col('Motors.id')), 'integer');
  res.json(await Pemilik.findAll({
    where,
    attributes: { include: [[jumlah, 'jumlah_motor']] },
    include: { model: Motor, attributes: [] },
    group: ['Pemilik.id'],
    order: [['nama', 'ASC']],
  }));
};

exports.tambah = async (req, res) => {
  res.status(201).json(await Pemilik.create(req.valid));
};

exports.ubah = async (req, res) => {
  const pemilik = await Pemilik.findByPk(req.params.id);
  if (!pemilik) return tidakAda(res);
  res.json(await pemilik.update(req.valid));
};

exports.hapus = async (req, res) => {
  const pemilik = await Pemilik.findByPk(req.params.id);
  if (!pemilik) return tidakAda(res);
  if (await Motor.count({ where: { pemilik_id: pemilik.id } })) {
    return res.status(409).json({ message: 'Pemilik masih memiliki motor' });
  }
  await pemilik.destroy();
  res.status(204).end();
};