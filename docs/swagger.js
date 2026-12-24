const paths = {};

// contoh = isi body contoh; tipe = jenis body; queryParams = list string/object query parameter
function api(method, path, tag, summary, contoh, tipe = 'application/json', queryParams = []) {
  const pathParams = [...path.matchAll(/{(\w+)}/g)].map(([, name]) => (
    { name, in: 'path', required: true, schema: { type: 'integer' } }
  ));
  const querySchema = queryParams.map((q) => (
    typeof q === 'string'
      ? { name: q, in: 'query', required: false, schema: { type: 'string' } }
      : { name: q.name, in: 'query', required: false, schema: { type: q.type || 'string' } }
  ));
  const params = [...pathParams, ...querySchema];

  const properties = contoh && Object.fromEntries(Object.entries(contoh).map(([k, v]) => [
    k, v === 'file' ? { type: 'string', format: 'binary' } : { type: typeof v === 'number' ? 'integer' : typeof v, example: v },
  ]));
  paths[path] ??= {};
  paths[path][method] = {
    tags: [tag],
    summary,
    parameters: params,
    ...(contoh && { requestBody: { content: { [tipe]: { schema: { type: 'object', properties } } } } }),
    ...(['/api/auth/register', '/api/auth/login', '/api/auth/refresh', '/api/auth/logout'].includes(path) && { security: [] }),
    responses: { 200: { description: 'Berhasil (201 untuk data baru, 204 tanpa isi)' }, 400: { description: 'Permintaan ditolak' } },
  };
}

const akun = { email: 'budi@mail.com', password: 'rahasia123' };
const token = { refresh_token: 'isi-refresh-token' };
const pemilik = { nama: 'Sari', no_wa: '081234567890', alamat: 'Batang' };
const motor = {
  pemilik_id: 1, nama: 'Beat', merek: 'Honda', tipe: 'matic', tahun: 2024, cc: 110,
  transmisi: 'otomatis', warna: 'hitam', lokasi: 'Batang', harga_per_hari: 75000,
  foto_url: 'https://example.com/foto-motor.jpg',
};
const pesanan = { motor_id: 1, tanggal_mulai: '2027-01-10', durasi_hari: 2, alamat_antar: 'Alun-alun Batang' };

api('post', '/api/auth/register', 'Auth', 'Registrasi penyewa', {
  nama: 'Budi', ...akun, no_wa: '081299999999', konfirmasi_password: 'rahasia123', setuju_syarat: true,
});
api('post', '/api/auth/login', 'Auth', 'Login', akun);
api('post', '/api/auth/refresh', 'Auth', 'Perbarui token', token);
api('post', '/api/auth/logout', 'Auth', 'Logout', token);
api('get', '/api/auth/me', 'Auth', 'Lihat profil');
api('put', '/api/auth/me', 'Auth', 'Ubah profil', { nama: 'Budi', no_wa: '081299999999' });
api('put', '/api/auth/me/password', 'Auth', 'Ganti kata sandi', { password_lama: 'rahasia123', password_baru: 'rahasia456' });

api('get', '/api/motor', 'Katalog', 'Daftar motor', null, 'application/json', [
  'cari', 'merek', 'tipe', 'status', { name: 'harga_min', type: 'integer' }, { name: 'harga_max', type: 'integer' }, 'urut', { name: 'page', type: 'integer' }, { name: 'limit', type: 'integer' }
]);
api('get', '/api/motor/{id}', 'Katalog', 'Detail motor');

api('get', '/api/pesanan', 'Pesanan', 'Riwayat pesanan', null, 'application/json', ['cari', 'status', 'dari', 'sampai']);
api('post', '/api/pesanan', 'Pesanan', 'Buat pesanan', pesanan);
api('get', '/api/pesanan/{id}', 'Pesanan', 'Detail pesanan');
api('put', '/api/pesanan/{id}', 'Pesanan', 'Ubah pesanan Draft', pesanan);
api('delete', '/api/pesanan/{id}', 'Pesanan', 'Hapus pesanan');
api('post', '/api/pesanan/{id}/kirim', 'Pesanan', 'Kirim ke WhatsApp');

api('get', '/api/favorit', 'Favorit', 'Daftar favorit', null, 'application/json', ['cari']);
api('post', '/api/favorit', 'Favorit', 'Tambah favorit', { motor_id: 1, label: 'liburan', catatan: 'irit' });
api('put', '/api/favorit/{id}', 'Favorit', 'Ubah favorit', { label: 'kerja', catatan: 'irit' });
api('delete', '/api/favorit/{id}', 'Favorit', 'Hapus favorit');

api('get', '/api/ulasan', 'Ulasan', 'Daftar ulasan', null, 'application/json', [{ name: 'motor_id', type: 'integer' }, { name: 'rating', type: 'integer' }, 'cari']);
api('post', '/api/ulasan', 'Ulasan', 'Tulis ulasan', { motor_id: 1, rating: 5, komentar: 'Bagus' });
api('put', '/api/ulasan/{id}', 'Ulasan', 'Ubah ulasan', { rating: 4, komentar: 'Cukup bagus' });
api('delete', '/api/ulasan/{id}', 'Ulasan', 'Hapus ulasan');

api('get', '/api/admin/dashboard', 'Admin', 'Ringkasan data');
api('get', '/api/admin/pemilik', 'Admin', 'Daftar pemilik');
api('post', '/api/admin/pemilik', 'Admin', 'Tambah pemilik', pemilik);
api('put', '/api/admin/pemilik/{id}', 'Admin', 'Ubah pemilik', pemilik);
api('delete', '/api/admin/pemilik/{id}', 'Admin', 'Hapus pemilik');
api('get', '/api/admin/motor', 'Admin', 'Daftar motor', null, 'application/json', ['cari', 'status', { name: 'pemilik_id', type: 'integer' }]);
api('post', '/api/admin/motor', 'Admin', 'Tambah motor', motor);
api('put', '/api/admin/motor/{id}', 'Admin', 'Ubah motor', { ...motor, status: 'DISEWA' });
api('delete', '/api/admin/motor/{id}', 'Admin', 'Hapus motor');
api('get', '/api/admin/pengguna', 'Admin', 'Daftar penyewa', null, 'application/json', ['cari']);
api('get', '/api/admin/pengguna/{id}', 'Admin', 'Detail penyewa');
api('patch', '/api/admin/pengguna/{id}', 'Admin', 'Blokir atau aktifkan', { status_akun: 'DIBLOKIR' });
api('delete', '/api/admin/pengguna/{id}', 'Admin', 'Hapus penyewa');
api('get', '/api/admin/pesanan', 'Admin', 'Pantau pesanan', null, 'application/json', ['penyewa', 'motor', 'status', 'dari', 'sampai']);

module.exports = {
  openapi: '3.0.3',
  info: { title: 'MOTOV API', version: '0.1.0' },
  components: { securitySchemes: { bearer: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
  security: [{ bearer: [] }],
  paths,
};
