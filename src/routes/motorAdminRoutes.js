const router = require('express').Router();
const { z } = require('zod');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const c = require('../controller/motorController');
const { id } = require('./schema');

const teks = (max) => z.string().trim().min(1).max(max);
const angka = z.coerce.number().int().positive().max(2147483647);
const status = z.enum(['TERSEDIA', 'DISEWA', 'NONAKTIF']);

const motor = z.object({
  pemilik_id: angka,
  nama: teks(100),
  merek: teks(50),
  tipe: z.enum(['matic', 'bebek', 'sport']),
  tahun: angka,
  cc: angka,
  transmisi: teks(20),
  warna: teks(30),
  deskripsi: z.string().max(2000).optional(),
  lokasi: teks(200),
  harga_per_hari: angka,
  status: status.optional(),
  foto_path: z.string().optional(),
  foto_url: z.string().optional(),
});
const filter = z.object({ cari: z.string().optional(), status: status.optional(), pemilik_id: angka.optional() });

router.use(auth('ADMIN'));
router.get('/', validate(filter, 'query'), c.daftar);
router.post('/', upload, validate(motor), c.tambah);
router.put('/:id', validate(id, 'params'), upload, validate(motor.partial()), c.ubah);
router.delete('/:id', validate(id, 'params'), c.hapus);

module.exports = router;
