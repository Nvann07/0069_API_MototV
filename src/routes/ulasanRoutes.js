const router = require('express').Router();
const { z } = require('zod');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const c = require('../controller/ulasanController');
const { id } = require('./schema');

const angka = z.number().int().positive().max(2147483647);
const isi = z.object({
  rating: z.number().int().min(1).max(5),
  komentar: z.string().trim().min(1).max(1000),
});
const baru = isi.extend({ motor_id: angka });
const filter = z.object({
  motor_id: z.coerce.number().int().positive().optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  cari: z.string().optional(),
});

router.get('/', auth(), validate(filter, 'query'), c.daftar);
router.post('/', auth('PENYEWA'), validate(baru), c.tambah);
router.put('/:id', auth('PENYEWA'), validate(id, 'params'), validate(isi.partial()), c.ubah);
router.delete('/:id', auth(), validate(id, 'params'), c.hapus);

module.exports = router;