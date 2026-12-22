const jwt = require('jsonwebtoken');
const { Pengguna } = require('../models');

const auth = (...roles) => async (req, res, next) => {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ message: 'Token tidak valid atau kedaluwarsa' });
  }

  // Dibaca dari database agar pemblokiran langsung berlaku
  const user = await Pengguna.findByPk(payload.sub);
  if (!user) return res.status(401).json({ message: 'Akun tidak ditemukan' });
  if (user.status_akun !== 'AKTIF') return res.status(403).json({ message: 'Akun diblokir' });
  if (roles.length && !roles.includes(user.role)) {
    return res.status(403).json({ message: 'Akses ditolak' });
  }

  req.user = user;
  next();
};

module.exports = auth;