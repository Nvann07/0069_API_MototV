const router = require('express').Router();
const { z } = require('zod');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const c = require('../controller/favoritController');
const { id } = require('./schema');

const isi = z.object({
  catatan: z.string().trim().max(500).optional(),
  label: z.string().trim().max(50).optional(),
});
const baru = isi.extend({ motor_id: z.number().int().positive().max(2147483647) });
const filter = z.object({ cari: z.string().optional() });

router.use(auth('PENYEWA'));
router.get('/', validate(filter, 'query'), c.daftar);
router.post('/', validate(baru), c.tambah);
router.put('/:id', validate(id, 'params'), validate(isi), c.ubah);
router.delete('/:id', validate(id, 'params'), c.hapus);

module.exports = router;