const bcrypt = require('bcryptjs');
const { sequelize, Pengguna } = require('../models');

async function seed() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_WA } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !ADMIN_WA) {
    throw new Error('Isi ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_WA di .env');
  }

  await sequelize.sync();
  // Tutup akses lewat Data API Supabase
  for (const t of ['pengguna', 'refresh_token', 'pemilik', 'motor', 'pesanan', 'favorit', 'ulasan']) {
    await sequelize.query(`ALTER TABLE ${t} ENABLE ROW LEVEL SECURITY`);
  }

  const [admin, baru] = await Pengguna.findOrCreate({
    where: { email: ADMIN_EMAIL.toLowerCase() },
    defaults: {
      nama: 'Admin', no_wa: ADMIN_WA, role: 'ADMIN',
      password_hash: await bcrypt.hash(ADMIN_PASSWORD, 10),
    },
  });
  console.log(baru ? 'Tabel dan admin dibuat' : `Akun sudah ada, role: ${admin.role}`);
}

seed()
  .catch((e) => { console.error(e.message); process.exitCode = 1; })
  .finally(() => sequelize.close());