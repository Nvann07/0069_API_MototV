const router = require('express').Router();
const { z } = require('zod');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const c = require('../controller/pesananController');
const { id } = require('./schema');

const hariIni = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
const tanggal = z.string().date();

const pesanan = z.object({
  motor_id: z.number().int().positive().max(2147483647),
  tanggal_mulai: tanggal.refine((d) => d >= hariIni(), 'Tidak boleh sebelum hari ini'),
  durasi_hari: z.number().int().min(1).max(365),
  alamat_antar: z.string().trim().min(1).max(500),
  catatan: z.string().trim().max(500).optional(),
});
const filter = z.object({
  cari: z.string().optional(),
  status: z.enum(['DRAFT', 'TERKIRIM']).optional(),
  dari: tanggal.optional(),
  sampai: tanggal.optional(),
});

router.use(auth('PENYEWA'));
router.get('/', validate(filter, 'query'), c.daftar);
router.get('/:id', validate(id, 'params'), c.detail);
router.post('/', validate(pesanan), c.tambah);
router.put('/:id', validate(id, 'params'), validate(pesanan.partial()), c.ubah);
router.delete('/:id', validate(id, 'params'), c.hapus);
router.post('/:id/kirim', validate(id, 'params'), c.kirim);

module.exports = router;