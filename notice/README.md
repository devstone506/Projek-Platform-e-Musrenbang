# NOTICE · e-Musrenbang Kecamatan Umbul Harjo

> **Docker (tugas SJK):** pakai [SJK.md](SJK.md). Langkah Docker lama di bawah (docker-compose.db.yml / web.yml) sudah digantikan.

Situs statis (HTML/CSS/JS, tanpa build) + API PHP + database MariaDB.
Tailwind, ikon Lucide, dan font Inter dimuat dari CDN, jadi perlu internet.

> Pemula? Ikuti **[PANDUAN.md](PANDUAN.md)**: langkah dari nol (aplikasi yang dipasang, perintah, uji coba, dan solusi masalah). Ringkasan di bawah untuk yang sudah terbiasa.

## Menjalankan

```bash
cp .env.example .env          # isi DB_PASS, DB_ROOT_PASS, APP_KEY; untuk lokal set OTP_MODE=dev
docker network create DevStone   # lewati jika jaringan ini sudah ada
docker compose -f docker-compose.db.yml up -d          # database (MariaDB)
docker compose -f docker-compose.web.yml up -d --build # situs + API di http://localhost:8080
```

- Sudah punya kontainer PHP sendiri? Arahkan ke folder ini, pastikan ekstensi `pdo_mysql` aktif,
  kontainernya ada di jaringan `DevStone`, dan `DB_HOST=emusrenbang_db`. Port 3306 database tidak
  dipublikasikan; tambahkan `ports: ["3306:3306"]` di `docker-compose.db.yml` bila perlu akses dari host.
- `db/init.sql` hanya dijalankan saat volume database masih kosong. Untuk mengulang dari awal
  (**menghapus semua data**): `docker compose -f docker-compose.db.yml down -v` lalu `up -d` lagi.
- Tanpa server PHP, halaman tetap terbuka tetapi menampilkan peringatan "Server database tidak
  terhubung". Nyalakan **Mode demo** (tombol di footer) untuk mencoba dengan data contoh di memori.

## Akun uji (data awal di db/init.sql)

Hanya ada tiga jenis pengguna. Username petugas **bukan nama orang**: `operator@<kelurahan>` dan `admin@kecamatan`.

| Peran | Login | Bisa apa |
|---|---|---|
| Warga | NIK `3404010101900001`, WA `081200010001` (dan 7 warga lain di tabel `warga`); OTP `123456` bila `OTP_MODE=dev` | Mengirim usulan dan mendukung (vote) **hanya di kelurahannya sendiri** (dari tabel `warga`, sesuai alamat NIK). Usulan kelurahan lain boleh dilihat, tetapi tombol dukungnya terkunci dan server menolak (403) |
| Operator kelurahan | `operator@giwangan`, `operator@sorosutan`, `operator@pandeyan`, `operator@warungboto`, `operator@mujamuju` | Hanya panel Kelurahan **miliknya**: memverifikasi usulan kelurahannya dan menambah usulan pemerintah untuk kelurahannya |
| Admin Kecamatan | `admin@kecamatan` | **Hanya melihat** dasbor rekapitulasi semua kelurahan (peringkat, dukungan, ekspor CSV, Berita Acara). Tidak bisa memverifikasi atau menambah usulan, dan tidak menerima notifikasi warga maupun nama pengusul |
| Kata sandi semua petugas | `operator123` | **ganti sebelum dipakai sungguhan**: `php api/tools/buat_hash.php 'sandi-baru'` lalu isi `operator.password_hash` |

Karena username mengikuti pola yang mudah ditebak, kata sandi menjadi satu-satunya rahasia: wajib diganti dan dibuat kuat. Login petugas dibatasi 5 percobaan salah per 15 menit untuk tiap kombinasi alamat IP dan username.

Operator hanya bisa memutuskan usulan kelurahannya sendiri, dan usulan kelurahan lain yang belum disetujui tidak dikirim ke browsernya (dipaksa di server, bukan hanya di tampilan). Nama warga pengusul hanya dikirim untuk usulan di kelurahan operator itu sendiri.

Dasbor yang dibuka ditentukan server dari kolom `operator.peran` (`dasbor_petugas()` di `api/inc/sesi.php`): `operator` -> panel Kelurahan, `admin` -> dasbor Kecamatan. Satu akun hanya punya satu dasbor. Di Mode demo, `operator@<kelurahan>` (misalnya `operator@giwangan`, tersedia untuk ketujuh kelurahan) -> panel Kelurahan dan `admin@kecamatan` -> dasbor Kecamatan, sandi sama-sama `musrenbang123`.

Database lama (sudah berjalan sebelum skema ini): jalankan sekali `db/migrasi-akun-sederhana.sql`, lalu `db/migrasi-voting-per-kelurahan.sql` (membuang dukungan lintas kelurahan yang terlanjur ada; barisnya tidak bisa dikembalikan). **Foto usulan** (fitur baru): jalankan sekali `db/migrasi-foto-usulan.sql` (hanya membuat tabel `usulan_foto`, data lama tidak diubah). Sebelum itu dijalankan, aplikasi tetap berjalan tetapi foto tidak tampil. Menambah operator kelurahan baru: tambahkan baris di tabel `operator` dengan `peran='operator'`, `id_kelurahan` terisi, dan username `operator@<kelurahan>`.

**Warga <-> operator tersambung:** usulan warga masuk ke kelurahan warga itu sendiri (dari tabel `warga`, bukan dari filter yang sedang dilihat). Setelah masuk, browser menanyakan `api/data.php` tiap 10 detik (`R.poll()` di `js/server.js`): usulan baru muncul di antrean operator, keputusan operator muncul di status warga. Layar tidak digambar ulang saat pengguna sedang mengetik atau membuka jendela detail.

## Struktur

```
index.html              kerangka HTML + komponen Tailwind (@apply) + daftar <script>
assets/                 logo.png (latar terang), logo-light.png (latar gelap)
css/
  warna.css             warna & gradasi (terang, gelap, cetak)   <- ubah warna di sini
  dasar.css             gaya dasar, aksesibilitas, aturan cetak
  komponen.css          tombol ganti tema, logo, hover tombol
  animasi.css           animasi, keyframes, prefers-reduced-motion
js/
  tema-awal.js          dimuat di <head>: pasang tema sebelum halaman digambar
  tailwind.config.js    peta warna Tailwind -> variabel CSS
  konfigurasi.js        konstanta: kelurahan, kategori, plafon, label status, akun demo
  teks.js               teks Panduan / Privasi / Bantuan
  fungsi.js             fungsi bantu umum ($, ic, esc, rp, fmt, hm, cu, fixA)
  data-contoh.js        data contoh di memori (Mode demo)
  state.js              objek state tunggal S
  klien-api.js          klien HTTP ke api/*.php
  tema.js               mode terang/gelap
  komponen.js           komponen bersama: bd, stat, toast, modal, sel, rpi
  foto.js               foto usulan: pilih (maks. 3), kecilkan di browser, pratinjau, galeri
  tata-letak.js         header, sidebar, kerangka dashboard
  autentikasi.js        login warga/petugas, OTP, logout
  halaman/beranda.js    halaman awal + tampilan publik
  halaman/warga.js      portal warga (tab Masuk / Usulan / Status)
  halaman/operator.js   dashboard operator kelurahan
  halaman/bappeda.js    dashboard kecamatan, ekspor CSV, Berita Acara
  server.js             penghubung UI <-> server (Mode demo mati)
  router.js             render(), pergantian peran/tab, hash #petugas, mode demo
  app.js                titik masuk, harus paling akhir
api/                    satu berkas per sumber daya, dipanggil sebagai api/<berkas>.php?aksi=<aksi>
  data.php              GET   potret data sesi ini (usulan, notifikasi, riwayat, pengguna) + token CSRF
  warga.php             POST  login, kirim_otp, verifikasi_otp, logout          (tabel warga, otp_warga)
  operator.php          POST  login (username + sandi), logout                  (tabel operator)
  usulan.php            POST  tambah, tambah_pemerintah (kelurahan operator sendiri), putuskan   (tabel usulan)
  voting.php            POST  dukung (hanya usulan di kelurahan warga itu sendiri)   (tabel voting)
  foto.php              GET   ?id=<id_foto> sajikan satu foto usulan, hanya bila sesi boleh melihat usulannya   (tabel usulan_foto)
  inc/                  modul bersama, tidak bisa dibuka langsung dari web
    mulai.php           dipanggil paling awal oleh tiap berkas di atas
    koneksi.php         .env dan koneksi PDO
    fungsi.php          respons JSON, validasi, pembatas percobaan, tentukan_aksi()
    sesi.php            sesi, CSRF, butuh_warga() / butuh_petugas()
    potret.php          potret data per peran (cakupan_usulan() = aturan siapa melihat apa, dipakai juga foto.php) + pencatat notifikasi/riwayat
    foto.php            periksa dan simpan foto usulan, daftar id foto per usulan
  tools/buat_hash.php   pembuat hash kata sandi (CLI)
db/init.sql             skema + data awal
db/migrasi-akun-sederhana.sql   untuk database yang sudah berjalan: username operator@<kelurahan> / admin@kecamatan, peran operator dan admin
db/migrasi-voting-per-kelurahan.sql   untuk database yang sudah berjalan: buang dukungan lintas kelurahan (warga hanya mendukung kelurahannya)
db/migrasi-foto-usulan.sql   untuk database yang sudah berjalan: buat tabel usulan_foto (foto usulan)
docker-compose.db.yml   database · docker-compose.web.yml + Dockerfile.web: situs & API (opsional)
```

Setiap endpoint memakai `?aksi=`, misalnya `POST api/usulan.php?aksi=putuskan`. Setiap respons perubahan berisi
potret data terbaru, dan front-end memasangnya ke `P`, `N`, `LOG` (lihat `R.apply()` di `js/server.js`).
Pagu di database dalam **rupiah**; di UI dalam **juta** (`pagu: 250` = Rp 250.000.000).
Status UI `terverifikasi` disimpan sebagai `disetujui` di kolom `status_verifikasi`.

### Nama lama -> nama baru

| Lama | Baru |
|---|---|
| `api/index.php?r=...` | `api/data.php`, `warga.php`, `operator.php`, `usulan.php`, `voting.php` (`?aksi=...`) |
| `api/src/{bootstrap,snapshot,handlers}.php` | `api/inc/{koneksi,fungsi,sesi,potret}.php` + fungsi tiap rute pindah ke berkas endpoint-nya |
| `css/tokens, base, components, animations` | `css/warna, dasar, komponen, animasi` |
| `js/config, content, utils, data` | `js/konfigurasi, teks, fungsi, data-contoh` |
| `js/api, remote, theme, theme-init` | `js/klien-api, server, tema, tema-awal` |
| `js/ui, layout, auth` | `js/komponen, tata-letak, autentikasi` |
| `js/pages/{landing,warga,operator,bappeda}` | `js/halaman/{beranda,warga,operator,bappeda}` |

## Aturan penting

- **Urutan `<script>` di `index.html` tidak boleh diubah.** Semua file memakai satu lingkup global
  (bukan ES module) karena atribut `onclick="..."` memanggil fungsi global.
- **Komponen `.btn .b-p .b-g .b-o .b-d .inp .lbl .card`** ada di `<style type="text/tailwindcss">`
  di `index.html`. Itu sengaja inline: Tailwind CDN hanya memproses `@apply` dari blok itu.
- **Mode gelap ditulis dua kali** di `css/warna.css` (otomatis dari perangkat, dan manual lewat tombol).
- **Teks dari database di-escape sekali** di `R.up()` / `R.apply()` (`js/server.js`) karena UI menyisipkannya
  ke `innerHTML`. Jangan escape lagi di tempat lain, dan jangan kirim teks yang sudah di-escape ke server.
- `OTP_MODE=dev` membuat semua orang bisa masuk dengan kode 123456. Jangan dipakai di server publik.
  Bawaannya `gateway`: OTP ditolak sampai pengiriman WhatsApp/Email disambungkan di `warga_kirim_otp()` (`api/warga.php`).

## Belum ada / perlu diputuskan

- Pengiriman OTP dan notifikasi WhatsApp/Email: pesan disimpan di tabel `notifikasi` (status `antrean`), belum terkirim.
- Foto usulan: maks. 3 foto per usulan, file asli yang dipilih maks. 10 MB per foto (`FOTO_ASLI_MB` di `js/foto.js`; format JPG, PNG, WebP). Disimpan di tabel `usulan_foto` (kolom `isi`) setelah dikecilkan browser ke sisi terpanjang 1280 px, maks. 800 KB per foto (`FOTO_MAKS_BYTE` di `api/inc/foto.php`) dan disajikan lewat `api/foto.php` dengan aturan akses yang sama dengan datanya. Belum ada: mengubah/menambah foto setelah usulan terkirim, dan batas jumlah usulan per warga per hari.
- Pendaftaran warga baru belum ada: warga harus sudah ada di tabel `warga`.
- Database baru berisi 5 dari 7 kelurahan Umbul Harjo; tampilan mengikuti isi tabel `kelurahan`.
- Plafon anggaran per kelurahan (Rp 1,5 miliar) dan "±68.000 jiwa" masih konstanta di kode.
- Ekspor CSV (`csv()` di `js/halaman/bappeda.js`) masih memakai API unduhan khusus Claude, jadi belum jalan di luar Claude.
- `docker-compose.web.yml` dan `.htaccess` belum dicoba di Docker/Apache. API diuji dengan PHP 8.3 + MariaDB 10.11.
