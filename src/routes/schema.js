const { z } = require('zod');

const no_wa = z.string()
  .transform((v) => v.replace(/[\s+-]/g, '').replace(/^0/, '62'))
  .pipe(z.string().regex(/^62\d{8,15}$/, 'Nomor WhatsApp tidak valid'));
const id = z.object({ id: z.coerce.number().int().positive().max(2147483647) });
const fotoUrl = z.string().trim().url().refine(
  (value) => /^https?:\/\//i.test(value),
  'URL foto harus menggunakan HTTP atau HTTPS',
);

module.exports = { no_wa, id, fotoUrl };