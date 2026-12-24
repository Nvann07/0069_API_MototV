const test = require('node:test');
const assert = require('node:assert');
const app = require('../index');

test('dokumentasi dan proteksi endpoint', async (t) => {
  const server = app.listen(0);
  t.after(() => server.close());
  const url = `http://127.0.0.1:${server.address().port}`;

  assert.strictEqual((await fetch(`${url}/api-docs/`)).status, 200);
  const spec = await (await fetch(`${url}/api-docs.json`)).json();
  const motorPostBody = spec.paths['/api/admin/motor'].post.requestBody.content;
  assert.ok(motorPostBody['application/json']);
  assert.strictEqual(motorPostBody['multipart/form-data'], undefined);
  assert.strictEqual(motorPostBody['application/json'].schema.properties.foto_url.type, 'string');

  // Semua endpoint selain register, login, refresh, logout harus menolak tanpa token
  for (const [path, operasi] of Object.entries(spec.paths)) {
    for (const [method, op] of Object.entries(operasi)) {
      if (op.security) continue;
      const res = await fetch(url + path.replace('{id}', '1'), { method: method.toUpperCase() });
      assert.strictEqual(res.status, 401, `${method} ${path}`);
    }
  }
});