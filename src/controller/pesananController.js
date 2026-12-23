const { Op } = require('sequelize');
const { Pesanan, Motor, Pemilik } = require('../models');

const gagal = (status, message) => Object.assign(new Error(message), { status });
const hariIni = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());

async function motorTersedia(id) {
  const motor = await Motor.findByPk(id);
  if (!motor) throw gagal(404, 'Motor tidak ditemukan');
  if (motor.status !== 'TERSEDIA') throw gagal(409, 'Motor tidak tersedia');
  return motor;
}

// Penyewa hanya bisa mengakses pesanannya sendiri
async function milikSaya(req) {
  const pesanan = await Pesanan.findOne({ where: { id: req.params.id, pengguna_id: req.user.id } });
  if (!pesanan) throw gagal(404, 'Pesanan tidak ditemukan');
  return pesanan;
}

exports.daftar = async (req, res) => {
  const { cari, status, dari, sampai } = req.valid;
  const where = { pengguna_id: req.user.id };
  if (status) where.status = status;
  if (dari || sampai) {
    where.tanggal_mulai = { [Op.between]: [dari || '1000-01-01', sampai || '9999-12-31'] };
  }
  res.json(await Pesanan.findAll({
    where,
    include: {
      model: Motor,
      attributes: ['nama', 'foto_path'],
      ...(cari && { where: { nama: { [Op.iLike]: `%${cari}%` } } }),
    },
    order: [['id', 'DESC']],
  }));
};

exports.detail = async (req, res) => res.json(await milikSaya(req));

exports.tambah = async (req, res) => {
  const motor = await motorTersedia(req.valid.motor_id);
  res.status(201).json(await Pesanan.create({
    ...req.valid,
    pengguna_id: req.user.id,
    estimasi_harga: motor.harga_per_hari * req.valid.durasi_hari,
  }));
};

exports.ubah = async (req, res) => {
  const pesanan = await milikSaya(req);
  if (pesanan.status !== 'DRAFT') throw gagal(409, 'Hanya pesanan Draft yang dapat diubah');
  const motor = await motorTersedia(req.valid.motor_id ?? pesanan.motor_id);
  const durasi = req.valid.durasi_hari ?? pesanan.durasi_hari;
  res.json(await pesanan.update({ ...req.valid, estimasi_harga: motor.harga_per_hari * durasi }));
};

exports.hapus = async (req, res) => {
  await (await milikSaya(req)).destroy();
  res.status(204).end();
};

// Kirim pertama maupun kirim ulang
exports.kirim = async (req, res) => {
  const pesanan = await milikSaya(req);
  const motor = await Motor.findByPk(pesanan.motor_id, { include: Pemilik });
  if (pesanan.status === 'DRAFT') {
    if (motor.status !== 'TERSEDIA') throw gagal(409, 'Motor tidak tersedia');
    if (pesanan.tanggal_mulai < hariIni()) throw gagal(409, 'Tanggal mulai sudah lewat, ubah pesanan dahulu');
  }

  const pesan = [
    'Halo, saya ingin menyewa motor.',
    `Nama: ${req.user.nama}`,
    `No. WA: ${req.user.no_wa}`,
    `Motor: ${motor.nama}`,
    `Tanggal mulai: ${pesanan.tanggal_mulai}`,
    `Durasi: ${pesanan.durasi_hari} hari`,
    `Alamat antar: ${pesanan.alamat_antar}`,
    `Catatan: ${pesanan.catatan || '-'}`,
    `Estimasi harga: Rp${pesanan.estimasi_harga.toLocaleString('id-ID')}`,
  ].join('\n');

  await pesanan.update({ status: 'TERKIRIM', sent_at: new Date() });
  res.json({ pesanan, pesan, url: `https://wa.me/${motor.Pemilik.no_wa}?text=${encodeURIComponent(pesan)}` });
};