const router = require('express').Router();
const { z } = require('zod');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const c = require('../controller/adminController');
const { id } = require('./schema');

const cari = z.object({ cari: z.string().optional() });
const status = z.object({ status_akun: z.enum(['AKTIF', 'DIBLOKIR']) });
const filterPesanan = z.object({
  penyewa: z.string().optional(),
  motor: z.string().optional(),
  status: z.enum(['DRAFT', 'TERKIRIM']).optional(),
  dari: z.string().date().optional(),
  sampai: z.string().date().optional(),
});

router.use(auth('ADMIN'));
router.get('/dashboard', c.dashboard);
router.get('/pengguna', validate(cari, 'query'), c.daftarPengguna);
router.get('/pengguna/:id', validate(id, 'params'), c.detailPengguna);
router.patch('/pengguna/:id', validate(id, 'params'), validate(status), c.ubahStatus);
router.delete('/pengguna/:id', validate(id, 'params'), c.hapusPengguna);
router.get('/pesanan', validate(filterPesanan, 'query'), c.daftarPesanan);

module.exports = router;