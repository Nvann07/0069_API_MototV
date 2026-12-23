const crypto = require('node:crypto');
const { createClient } = require('@supabase/supabase-js');

const bucket = () => createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY)
  .storage.from(process.env.SUPABASE_BUCKET);

async function unggahFoto(file) {
  const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[file.mimetype];
  if (!ext) throw Object.assign(new Error('Foto harus JPG, PNG, atau WEBP'), { status: 400 });
  const nama = `${crypto.randomUUID()}.${ext}`;
  const { error } = await bucket().upload(nama, file.buffer, { contentType: file.mimetype });
  if (error) throw Object.assign(new Error('Gagal mengunggah foto'), { status: 502 });
  return bucket().getPublicUrl(nama).data.publicUrl;
}

async function hapusFoto(url) {
  if (!url) return;
  const { error } = await bucket().remove([url.split('/').pop()]);
  if (error) console.error('Gagal menghapus foto:', error.message);
}

module.exports = { unggahFoto, hapusFoto };