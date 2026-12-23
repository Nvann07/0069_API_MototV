const router = require('express').Router();
const { z } = require('zod');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const c = require('../controller/katalogController');
const { id } = require('./schema');

const harga = z.coerce.number().int().min(0).max(2147483647).optional();
const filter = z.object({
  cari: z.string().optional(),
  merek: z.string().optional(),
  tipe: z.enum(['matic', 'bebek', 'sport']).optional(),
  status: z.enum(['TERSEDIA', 'DISEWA']).optional(),
  harga_min: harga,
  harga_max: harga,
  urut: z.enum(['termurah', 'termahal', 'rating', 'terbaru']).default('terbaru'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

router.use(auth());
router.get('/', validate(filter, 'query'), c.daftar);
router.get('/:id', validate(id, 'params'), c.detail);

module.exports = router;