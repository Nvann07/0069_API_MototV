
### 🗓️ Minggu [1] ([22-23/12/2026] )

- **Setup Database**: Inisialisasi dan konfigurasi database sebagai fondasi penyimpanan data aplikasi, termasuk pengaturan koneksi database dan konfigurasi environment untuk mendukung komunikasi antara backend dan database.
- **Struktur Models**: Pembuatan dan pengorganisasian folder `models` sebagai tempat pendefinisian model data yang merepresentasikan struktur tabel database. Tahap ini menjadi dasar pengelolaan data serta integrasi antara model dan fitur backend pada tahap pengembangan selanjutnya.


### 🗓️ Minggu 1 – Hari Kedua [24/12/2026]

- **Integrasi Backend & Pengembangan Fitur**: Melanjutkan pengembangan backend setelah penyelesaian setup database, model, seed, autentikasi, serta pengelolaan pemilik dan motor. Tahap ini difokuskan pada persiapan implementasi fitur katalog, pesanan, favorit, ulasan, dan pengelolaan pengguna.
- **Pengujian dan Validasi**: Memastikan struktur backend, relasi data, serta autentikasi dapat berjalan sesuai kebutuhan sebelum melanjutkan pengembangan fitur berikutnya.


### 🗓️ Minggu 1 – Hari Ketiga [25/12/2026]

- **Penyelesaian Server, Fitur Pesanan & Dokumentasi**: Menghubungkan seluruh route utama pada `index.js`, menambahkan model dan route pesanan, script seed awal, middleware validasi, serta memperbarui dokumentasi Swagger dan endpoint terkait (`auth`, `pemilik`, `motor`, dan `storage`).
- **Perapian Struktur Proyek & Pengujian**: Merapikan struktur folder dengan memindahkan `config` dan `models` ke dalam `src/`, menghapus folder lama beserta file `.gitkeep`, menyesuaikan path `.sequelizerc` ke `src/`, serta menambahkan pengujian pada folder `tests/` (`aturan.test.js`, `motorFotoUrl.test.js`, dan `swagger.test.js`).
