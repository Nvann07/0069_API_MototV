const router = require('express').Router();
const { z } = require('zod');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const c = require('../controller/pemilikController');
const { no_wa, id } = require('./schema');

const pemilik = z.object({
  nama: z.string().trim().min(1).max(100),
  no_wa,
  alamat: z.string().trim().min(1).max(300),
});

router.use(auth('ADMIN'));
router.get('/', c.daftar);
router.post('/', validate(pemilik), c.tambah);
router.put('/:id', validate(id, 'params'), validate(pemilik.partial()), c.ubah);
router.delete('/:id', validate(id, 'params'), c.hapus);

module.exports = router;