const test = require('node:test');
const assert = require('node:assert');
const { fotoUrl } = require('../src/routes/schema');

test('URL foto motor menerima HTTP(S) dan menolak URL tidak aman atau tidak valid', () => {
  assert.strictEqual(fotoUrl.safeParse('https://images.example/motor.jpg').success, true);
  assert.strictEqual(fotoUrl.safeParse('http://images.example/motor.jpg').success, true);
  assert.strictEqual(fotoUrl.safeParse('javascript:alert(1)').success, false);
  assert.strictEqual(fotoUrl.safeParse('bukan-url').success, false);
});
