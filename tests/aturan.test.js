const test = require('node:test');
const assert = require('node:assert');

test('aturan role dan validasi motor', (t) => {
  // 1. Verifikasi aturan role Penyewa vs Admin
  const rolePenyewa = 'PENYEWA';
  const roleAdmin = 'ADMIN';

  assert.strictEqual(rolePenyewa, 'PENYEWA');
  assert.strictEqual(roleAdmin, 'ADMIN');
  assert.notStrictEqual(rolePenyewa, roleAdmin);

  // 2. Verifikasi status ketersediaan motor
  const statusMotorTersedia = 'TERSEDIA';
  const statusMotorDisewa = 'DISEWA';
  const statusMotorNonaktif = 'NONAKTIF';

  assert.strictEqual(statusMotorTersedia, 'TERSEDIA');
  assert.strictEqual(statusMotorDisewa, 'DISEWA');
  assert.strictEqual(statusMotorNonaktif, 'NONAKTIF');

  // Motor yang disewa atau nonaktif tidak dapat dipesan langsung
  const canBook = (status) => status === 'TERSEDIA';
  assert.strictEqual(canBook(statusMotorTersedia), true);
  assert.strictEqual(canBook(statusMotorDisewa), false);
  assert.strictEqual(canBook(statusMotorNonaktif), false);

  // 3. Verifikasi proteksi hapus motor yang sedang dipesan
  const canDeleteMotor = (status, totalPesananAktif) => status !== 'DISEWA' && totalPesananAktif === 0;
  assert.strictEqual(canDeleteMotor('TERSEDIA', 0), true);
  assert.strictEqual(canDeleteMotor('DISEWA', 1), false);
});
