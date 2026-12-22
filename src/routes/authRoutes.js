const router = require('express').Router();
const { z } = require('zod');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const c = require('../controller/authController');

const nama = z.string().trim().min(1).max(100);
const email = z.string().trim().toLowerCase().email();
const password = z.string().min(8, 'Minimal 8 karakter').max(72);
const no_wa = z.string()
  .transform((v) => v.replace(/[\s+-]/g, '').replace(/^0/, '62'))
  .pipe(z.string().regex(/^62\d{8,15}$/, 'Nomor WhatsApp tidak valid'));

const register = z.object({
  nama, email, no_wa, password,
  konfirmasi_password: z.string(),
  setuju_syarat: z.literal(true),
}).refine((d) => d.password === d.konfirmasi_password, {
  path: ['konfirmasi_password'], message: 'Konfirmasi kata sandi tidak sama',
});
const login = z.object({ email, password: z.string() });
const token = z.object({ refresh_token: z.string().min(1) });
const profil = z.object({ nama, no_wa }).partial();
const gantiPassword = z.object({ password_lama: z.string(), password_baru: password });

router.post('/register', validate(register), c.register);
router.post('/login', validate(login), c.login);
router.post('/refresh', validate(token), c.refresh);
router.post('/logout', validate(token), c.logout);
router.get('/me', auth(), c.profil);
router.put('/me', auth(), validate(profil), c.ubahProfil);
router.put('/me/password', auth(), validate(gantiPassword), c.ubahPassword);

module.exports = router;