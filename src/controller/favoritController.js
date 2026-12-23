const { Op } = require('sequelize');
const { Favorit, Motor } = require('../models');

const tidakAda = (res) => res.status(404).json({ message: 'Data tidak ditemukan' });
const milikSaya = (req) => ({ id: req.params.id, pengguna_id: req.user.id });

exports.daftar = async (req, res) => {
  const { cari } = req.valid;
  const where = { pengguna_id: req.user.id };
  if (cari) {
    where[Op.or] = [{ label: { [Op.iLike]: `%${cari}%` } }, { '$Motor.nama$': { [Op.iLike]: `%${cari}%` } }];
  }
  res.json(await Favorit.findAll({
    where,
    include: { model: Motor, attributes: ['nama', 'foto_path', 'harga_per_hari', 'status'] },
    order: [['id', 'DESC']],
  }));
};

exports.tambah = async (req, res) => {
  const motor = await Motor.findByPk(req.valid.motor_id);
  if (!motor || motor.status === 'NONAKTIF') return tidakAda(res);
  res.status(201).json(await Favorit.create({ ...req.valid, pengguna_id: req.user.id }));
};

exports.ubah = async (req, res) => {
  const favorit = await Favorit.findOne({ where: milikSaya(req) });
  if (!favorit) return tidakAda(res);
  res.json(await favorit.update(req.valid));
};

exports.hapus = async (req, res) => {
  if (!(await Favorit.destroy({ where: milikSaya(req) }))) return tidakAda(res);
  res.status(204).end();
};