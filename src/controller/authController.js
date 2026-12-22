const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('node:crypto');
const { Op } = require('sequelize');
const { Pengguna, RefreshToken } = require('../models');

const hash = (t) => crypto.createHash('sha256').update(t).digest('hex');
const profil = ({ id, nama, email, no_wa, role }) => ({ id, nama, email, no_wa, role });

async function buatToken(user) {
  const access_token = jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, { expiresIn: '15m' });
  const refresh_token = crypto.randomBytes(48).toString('hex');
  await RefreshToken.create({
    pengguna_id: user.id,
    token_hash: hash(refresh_token),
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });
  return { access_token, refresh_token, role: user.role };
}

exports.register = async (req, res) => {
  const { nama, email, no_wa, password } = req.valid;
  const user = await Pengguna.create({
    nama, email, no_wa, password_hash: await bcrypt.hash(password, 10),
  });
  res.status(201).json(profil(user));
};

exports.login = async (req, res) => {
  const salah = () => res.status(401).json({ message: 'Email atau kata sandi salah' });
  const user = await Pengguna.findOne({ where: { email: req.valid.email } });
  if (!user) return salah();
  if (user.terkunci_sampai > new Date()) {
    return res.status(423).json({ message: 'Akun dikunci sementara, coba lagi nanti' });
  }

  if (!(await bcrypt.compare(req.valid.password, user.password_hash))) {
    const kunci = user.gagal_login >= 4;
    await user.update({
      gagal_login: kunci ? 0 : user.gagal_login + 1,
      terkunci_sampai: kunci ? new Date(Date.now() + 15 * 60 * 1000) : null,
    });
    return salah();
  }
  if (user.status_akun !== 'AKTIF') return res.status(403).json({ message: 'Akun diblokir' });

  await user.update({ gagal_login: 0, terkunci_sampai: null });
  res.json(await buatToken(user));
};

exports.refresh = async (req, res) => {
  const ditolak = () => res.status(401).json({ message: 'Refresh token tidak berlaku' });
  // Token lama langsung dicabut (rotasi)
  const [, rows] = await RefreshToken.update({ revoked: true }, {
    where: { token_hash: hash(req.valid.refresh_token), revoked: false, expires_at: { [Op.gt]: new Date() } },
    returning: true,
  });
  if (!rows.length) return ditolak();
  const user = await Pengguna.findByPk(rows[0].pengguna_id);
  if (!user || user.status_akun !== 'AKTIF') return ditolak();
  res.json(await buatToken(user));
};

exports.logout = async (req, res) => {
  await RefreshToken.update({ revoked: true }, { where: { token_hash: hash(req.valid.refresh_token) } });
  res.status(204).end();
};

exports.profil = (req, res) => res.json(profil(req.user));

exports.ubahProfil = async (req, res) => {
  await req.user.update(req.valid);
  res.json(profil(req.user));
};

exports.ubahPassword = async (req, res) => {
  const { password_lama, password_baru } = req.valid;
  if (!(await bcrypt.compare(password_lama, req.user.password_hash))) {
    return res.status(400).json({ message: 'Kata sandi lama salah' });
  }
  await req.user.update({ password_hash: await bcrypt.hash(password_baru, 10) });
  await RefreshToken.update({ revoked: true }, { where: { pengguna_id: req.user.id } });
  res.status(204).end();
};