const { Op } = require('sequelize');
const { Motor, Pemilik, Pesanan } = require('../models');
const { unggahFoto, hapusFoto } = require('../config/storage');

const tidakAda = (res) => res.status(404).json({ message: 'Motor tidak ditemukan' });

exports.daftar = async (req, res) => {
  const { cari, status, pemilik_id } = req.valid;
  const where = {};
  if (cari) where[Op.or] = [{ nama: { [Op.iLike]: `%${cari}%` } }, { merek: { [Op.iLike]: `%${cari}%` } }];
  if (status) where.status = status;
  if (pemilik_id) where.pemilik_id = pemilik_id;
  res.json(await Motor.findAll({
    where,
    include: { model: Pemilik, attributes: ['nama'] },
    order: [['id', 'DESC']],
  }));
};

exports.tambah = async (req, res) => {
  const data = { ...req.valid };
  if (req.file) data.foto_path = await unggahFoto(req.file);
  res.status(201).json(await Motor.create(data));
};

exports.ubah = async (req, res) => {
  const motor = await Motor.findByPk(req.params.id);
  if (!motor) return tidakAda(res);

  const data = { ...req.valid };
  const fotoLama = motor.foto_path;
  if (req.file) data.foto_path = await unggahFoto(req.file);
  if (data.status) data.status_updated_at = new Date();

  await motor.update(data);
  if (req.file) await hapusFoto(fotoLama);
  res.json(motor);
};

exports.hapus = async (req, res) => {
  const motor = await Motor.findByPk(req.params.id);
  if (!motor) return tidakAda(res);
  if (await Pesanan.count({ where: { motor_id: motor.id } })) {
    return res.status(409).json({ message: 'Motor sudah memiliki pesanan, nonaktifkan saja' });
  }
  await motor.destroy();
  await hapusFoto(motor.foto_path);
  res.status(204).end();
};