# Panduan Menjalankan NOTICE dari Nol

> **Docker (tugas SJK):** pakai [SJK.md](SJK.md). Langkah Docker lama di bawah (docker-compose.db.yml / web.yml) sudah digantikan.

Panduan ini untuk Windows (macOS/Linux sama, hanya cara membuka terminal yang berbeda).
Ada dua jalur. Pilih **salah satu**:

- **Jalur A: Docker** (sesuai `docker-compose.db.yml` milikmu). Direkomendasikan.
- **Jalur B: Laragon atau XAMPP** (tanpa Docker, memakai phpMyAdmin).

---

## 0. Aplikasi yang perlu dipasang

| Aplikasi | Untuk apa | Jalur |
|---|---|---|
| Docker Desktop (docker.com/products/docker-desktop) | menjalankan database dan server web | A |
| Visual Studio Code (code.visualstudio.com) | mengedit file `.env` dan kode | A dan B |
| Laragon (laragon.org, versi Full) atau XAMPP | PHP + Apache + MySQL/MariaDB + phpMyAdmin | B |
| Browser (Chrome, Edge, atau Firefox) | membuka aplikasi | A dan B |

Syarat PHP untuk jalur B: **PHP 8.1 atau lebih baru** dengan ekstensi `pdo_mysql` (bawaan Laragon/XAMPP).

---

## Jalur A: Docker

### A1. Pasang dan nyalakan Docker Desktop
1. Unduh dan pasang Docker Desktop, lalu restart komputer jika diminta.
2. Buka **Docker Desktop**. Tunggu sampai di pojok kiri bawah tertulis **Engine running** (warna hijau).
3. Jika muncul error "virtualization", aktifkan *Virtualization* (VT-x / SVM) di BIOS, atau pasang WSL2 sesuai petunjuk di layar Docker.

### A2. Ekstrak proyek dan buka terminal
1. Ekstrak `notice-e-musrenbang.zip` ke folder, misalnya `C:\proyek\notice`.
2. Buka folder itu di File Explorer, klik kanan di area kosong, pilih **Open in Terminal** (atau buka VS Code, menu **File > Open Folder**, lalu **Terminal > New Terminal**).
3. Pastikan terminal berada di folder proyek. Cek dengan perintah `dir`: harus terlihat `index.html`, `api`, `db`, `docker-compose.db.yml`.

### A3. Buat file `.env`
```powershell
copy .env.example .env
code .env
```
(`code .env` membuka file di VS Code. Atau pakai Notepad: `notepad .env`.)

Isi nilai berikut:

| Baris | Isi |
|---|---|
| `DB_PASS` | sandi pengguna database, bebas (contoh: `Pass_NOTICE_2026`) |
| `DB_ROOT_PASS` | sandi root database, bebas dan berbeda |
| `APP_KEY` | boleh dikosongkan. Kalau mau diisi: `docker run --rm php:8.3-cli php -r "echo bin2hex(random_bytes(32));"` lalu salin hasilnya |
| `OTP_MODE` | `dev` (untuk uji di komputer sendiri; kode OTP selalu `123456`) |

Biarkan `DB_HOST=emusrenbang_db`. **Simpan file dengan akhir baris LF**: di VS Code lihat pojok kanan bawah, jika tertulis `CRLF` klik lalu pilih `LF`, lalu simpan.

### A4. Buat jaringan Docker
```powershell
docker network create DevStone
```
Kalau muncul "already exists", abaikan, artinya sudah ada.

### A5. Jalankan database
```powershell
docker compose -f docker-compose.db.yml down -v
docker compose -f docker-compose.db.yml up -d
docker logs emusrenbang_db
```
- `down -v` menghapus data lama supaya skema baru terpasang. Aman karena isinya hanya data contoh. Jika baru pertama kali, pesan "no such service/volume" boleh diabaikan.
- Tunggu sekitar 30 detik. Pada `docker logs` harus terlihat `ready for connections` dan **tidak ada** baris `ERROR`.
- Cek tabelnya (akan diminta sandi root dari `DB_ROOT_PASS`):
```powershell
docker exec -it emusrenbang_db mariadb -uroot -p db_emusrenbang -e "show tables;"
```
Harus muncul 11 tabel (`kategori_usulan`, `kelurahan`, `notifikasi`, `operator`, `otp_warga`, `riwayat_keputusan`, `throttle`, `usulan`, `usulan_foto`, `voting`, `warga`).

### A6. Jalankan situs dan API
```powershell
docker compose -f docker-compose.web.yml up -d --build
```
Pertama kali butuh beberapa menit (mengunduh PHP dan memasang ekstensi database). Setelah selesai:
```powershell
docker ps
```
Harus ada dua kontainer: `emusrenbang_db` dan `emusrenbang_web`.

### A7. Buka aplikasi
1. Buka **http://localhost:8080/api/data.php**. Harus tampil JSON yang diawali `{"ok":true`. Ini membuktikan PHP dan database sudah tersambung.
2. Buka **http://localhost:8080**. Tidak boleh ada banner kuning "Server database tidak terhubung".

Port 8080 sudah dipakai program lain? Ubah `"8080:80"` di `docker-compose.web.yml` menjadi `"8081:80"`, lalu jalankan perintah A6 lagi.

### A8. (Opsional) Lihat isi database lewat phpMyAdmin
```powershell
docker run -d --name pma --network DevStone -e PMA_HOST=emusrenbang_db -p 8082:80 phpmyadmin
```
Buka http://localhost:8082, masuk dengan pengguna `root` dan sandi `DB_ROOT_PASS`, lalu pilih database `db_emusrenbang`.

### Berhenti dan mulai lagi
```powershell
docker compose -f docker-compose.web.yml down      # matikan situs
docker compose -f docker-compose.db.yml down       # matikan database (data tetap aman)
docker compose -f docker-compose.db.yml up -d      # nyalakan lagi
docker compose -f docker-compose.web.yml up -d     # nyalakan lagi
```
Mengubah `.env` tidak langsung berlaku. Setelah mengedit, jalankan `docker compose -f docker-compose.web.yml up -d --force-recreate`.
Mengubah isi `css/`, `js/`, `api/` langsung berlaku: cukup muat ulang browser (Ctrl+F5).

---

## Jalur B: Laragon atau XAMPP (tanpa Docker)

1. Pasang Laragon (Full) atau XAMPP, lalu nyalakan **Apache** dan **MySQL/MariaDB** (Laragon: tombol **Start All**; XAMPP: tombol Start di baris Apache dan MySQL).
2. Ekstrak zip ke folder web:
   - Laragon: `C:\laragon\www\notice`
   - XAMPP: `C:\xampp\htdocs\notice`
3. Buka phpMyAdmin (Laragon: tombol **Database** lalu phpMyAdmin; XAMPP: http://localhost/phpmyadmin).
   - Klik **New**, nama database `db_emusrenbang`, collation `utf8mb4_unicode_ci`, klik **Create**.
   - Pilih database itu, tab **Import**, pilih file `db\init.sql` dari folder proyek, klik **Import**. Harus muncul 11 tabel.
4. Di folder proyek, salin `.env.example` menjadi `.env`, lalu isi:
   ```
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_NAME=db_emusrenbang
   DB_USER=root
   DB_PASS=
   OTP_MODE=dev
   ```
   (Laragon dan XAMPP secara bawaan memakai pengguna `root` tanpa sandi. Kosongkan `DB_PASS` jika memang begitu.)
5. Buka **http://localhost/notice/api/data.php**. Harus tampil JSON `{"ok":true`. Lalu buka **http://localhost/notice/**.

Jalur B belum saya coba langsung di Laragon/XAMPP. Kalau gagal, kirim pesan error yang muncul.

---

## Uji coba setelah menyala

| # | Lakukan | Hasil yang benar |
|---|---|---|
| 1 | Buka halaman utama | Banner biru dengan dua lingkaran, tanpa banner kuning |
| 2 | Isi form masuk warga: NIK `3404010101900001`, WA `081200010001`, klik masuk, pilih WhatsApp, isi OTP `123456` | Masuk sebagai **Budi Santoso** |
| 3 | Buka tab Usulan, klik dukung pada satu usulan | Jumlah dukungan bertambah 1 |
| 4 | Kirim usulan baru lewat tombol usulan | Muncul di tab Status dengan label menunggu |
| 5 | Keluar, lalu masuk lagi dengan NIK dan WA yang sama | Masuk **tanpa** OTP |
| 6 | Buka alamat aplikasi + `#petugas` (contoh `http://localhost:8080/#petugas`), masuk `operator@sorosutan` dengan sandi `operator123` | Dasbor Operator Kelurahan Sorosutan, hanya usulan Sorosutan |
| 7 | Buka usulan "Posyandu Keliling", centang 4 kotak, isi pagu, pilih Terverifikasi | Status berubah, masuk ke riwayat |
| 8 | Keluar, masuk `operator@giwangan` / `operator123` | Dasbor Operator Kelurahan Giwangan: **hanya** satu dasbor, tanpa pintasan ke dasbor Kecamatan |
| 9 | Keluar, masuk `admin@kecamatan` / `operator123` | **Hanya** dasbor rekap Kecamatan (hanya melihat): tanpa Panel Kelurahan, tanpa tombol verifikasi |
| 10 | Masuk lagi sebagai `operator@giwangan`, klik **Usulan Pemerintah**, isi form, publikasikan | Kelurahan terkunci ke Giwangan; usulan muncul di Portal Warga Giwangan saja |
| 11 | Buka dua jendela: warga mengirim usulan (langkah 4) dan `operator@giwangan` membuka dasbornya | Dalam ±10 detik usulan muncul di antrean operator tanpa muat ulang; keputusan operator juga muncul di status warga |
| 12 | Klik tombol **Mode gelap** di pojok kanan atas | Seluruh halaman berganti gelap |


**Foto usulan (fitur baru):** untuk database yang sudah berjalan, jalankan sekali `db/migrasi-foto-usulan.sql` (cara sama; hanya membuat tabel `usulan_foto`, aman diulang). Foto disimpan di database, jadi tidak ada folder yang perlu dibuat. Jika dilewati, aplikasi tetap jalan tetapi foto tidak muncul (ada catatan di log error PHP).

Cek di database setelah langkah 4 dan 7 (Jalur A):
```powershell
docker exec -it emusrenbang_db mariadb -uroot -p db_emusrenbang -e "select id_usulan,judul_usulan,status_verifikasi from usulan order by id_usulan desc limit 3;"
```
Jalur B: buka tabel `usulan` di phpMyAdmin.

**Cek yang harus gagal (tanda keamanan bekerja):**
- NIK acak atau sandi salah: harus ditolak.
- Sandi petugas salah 5 kali: harus diblokir sementara.
- Masuk sebagai warga Giwangan (NIK `3404010101900001`), pilih Kel. Sorosutan di tab Usulan: tombol dukung harus terkunci. Permintaan dukung langsung ke API untuk usulan Sorosutan harus ditolak (403).
- Login `operator@giwangan`, lalu coba memutuskan usulan kelurahan lain: harus ditolak ("bukan dari kelurahan Anda").
- Login `admin@kecamatan`: tidak boleh ada tombol verifikasi, dan permintaan verifikasi langsung ke API harus ditolak (403).
- Buka `/.env`, `/db/init.sql`, dan `/api/inc/koneksi.php`: tidak boleh menampilkan isi file (404 atau halaman kosong).

---

## Jika ada masalah

| Gejala | Penyebab dan solusi |
|---|---|
| `/api/data.php` menjawab "Unknown column 'u.judul_usulan'" (atau kolom/tabel lain tidak ditemukan) | Database masih berisi skema lama (hasil impor `init.sql` yang asli). Hapus database (phpMyAdmin: pilih database, tab **Operations**, **Drop the database**), buat lagi `db_emusrenbang` (collation `utf8mb4_unicode_ci`), lalu Import `db\init.sql` **dari folder proyek ini**. Jalur Docker: `docker compose -f docker-compose.db.yml down -v` lalu `up -d` |
| Banner kuning "Server database tidak terhubung" | Server PHP belum jalan atau salah alamat. Cek `docker ps`. Buka `/api/data.php` untuk melihat pesan aslinya |
| `/api/data.php` menjawab "Database tidak terhubung" | PHP sudah jalan, tetapi tidak bisa masuk ke database. Jalankan alat periksa (di bawah tabel ini) untuk melihat penyebab persisnya. Penyebab tersering: file `.env` tidak ada atau salah nama (`.env.txt`), atau berisi nilai Docker (`DB_HOST=emusrenbang_db`, `DB_USER=user`) padahal di Laragon/XAMPP harus `127.0.0.1`, `root`, dan sandi kosong; MySQL belum dinyalakan; database `db_emusrenbang` belum dibuat atau belum di-Import |
| `network DevStone declared as external, but could not be found` | Jalankan `docker network create DevStone` |
| `port is already allocated` | Port dipakai program lain. Ganti angka sebelum titik dua di `ports:` |
| Sandi database sudah diganti di `.env` tapi tidak berlaku | Sandi hanya dipasang saat database pertama dibuat. Jalankan `docker compose -f docker-compose.db.yml down -v` lalu `up -d` (menghapus data) |
| Saat kirim OTP muncul "Layanan pengiriman OTP belum dikonfigurasi" | `OTP_MODE` belum `dev`. Ubah di `.env`, lalu `up -d --force-recreate` |
| Kirim usulan dengan foto gagal ("Terjadi kesalahan pada server"), tanpa foto berhasil | Tabel `usulan_foto` belum ada (jalankan `db/migrasi-foto-usulan.sql`), atau batas `max_allowed_packet` MySQL terlalu kecil (XAMPP lama memakai 1 MB; naikkan jadi 16M di `my.ini`). Foto yang terkirim sudah dikecilkan browser, umumnya di bawah 600 KB |
| Tampilan berantakan atau tanpa gaya | Tailwind, ikon, dan font dimuat dari internet. Pastikan koneksi aktif |
| Ingin melihat error PHP | `docker logs emusrenbang_web` (Jalur B: file `error.log` Apache) |
| Ingin melihat error JavaScript | Tekan F12 di browser, tab Console. Untuk permintaan API: tab Network, klik baris merah, lihat Response |

### Login warga gagal

Perhatikan pesan merah di bawah form, lalu cocokkan:

| Pesan | Artinya dan solusi |
|---|---|
| NIK atau nomor WhatsApp tidak terdaftar. | NIK dan nomor tidak cocok dengan tabel `warga`. Lihat data yang valid: `docker exec -it emusrenbang_db mariadb -uroot -p db_emusrenbang -e "select nik,no_whatsapp from warga;"` (Jalur B: tabel `warga` di phpMyAdmin). Format nomor bebas (`0812...`, `+62 812-...`) asalkan angkanya sama |
| Terlalu banyak percobaan. Coba lagi beberapa menit lagi. | Terkunci 15 menit setelah 5x salah pada NIK yang sama. Buka kunci: `... -e "delete from throttle;"` (perintah sama seperti di atas) |
| Layanan pengiriman OTP belum dikonfigurasi. | `OTP_MODE` belum `dev`. Ubah di `.env`, lalu `docker compose -f docker-compose.web.yml up -d --force-recreate` (mengedit `.env` saja tidak cukup, kontainer harus dibuat ulang) |
| Batas 3x OTP per hari tercapai. | Uji coba berulang menghabiskan jatah. Reset: `... -e "delete from otp_warga;"` |
| Kode OTP salah. / Kode kedaluwarsa. | Dengan `OTP_MODE=dev` kodenya selalu `123456`. Kode berlaku 2 menit, setelah itu kirim ulang |
| Kanal tidak dikenal. | Versi lama yang belum menerima tombol SMS. Pakai `api/warga.php` terbaru |
| Sesi tidak valid. Muat ulang halaman. | Tekan Ctrl+F5, lalu coba lagi |
| Tidak ada pesan sama sekali | Tekan F12, tab Network, klik permintaan `warga.php`, lalu lihat Response-nya |

Pastikan juga tombol **Mode demo** di footer dalam keadaan **mati**; Mode demo memakai data contoh, bukan database.

**Alat periksa koneksi** (menunjukkan file `.env` yang terbaca dan alasan gagalnya, tanpa menampilkan sandi):
- Laragon: buka Terminal Laragon, lalu `cd C:\laragon\www\notice` dan `php api\tools\cek_koneksi.php`
- XAMPP: `C:\xampp\php\php.exe api\tools\cek_koneksi.php` (dari folder proyek)
- Docker: `docker exec -it emusrenbang_web php api/tools/cek_koneksi.php`

Cara cepat tanpa terminal: tambahkan baris `APP_DEBUG=1` di `.env`, lalu muat ulang `/api/data.php`. Respons akan memuat kolom `detail` berisi penyebab aslinya. Hapus baris itu (atau set `0`) setelah selesai, jangan dipakai di server publik.

Kalau minta bantuan, kirimkan: langkah yang sedang dikerjakan, pesan error lengkap (atau tangkapan layar), dan hasil `docker ps`.

---

## Sebelum dipakai di server publik

- Ubah `OTP_MODE` kembali ke `gateway`. Dengan `dev`, siapa pun bisa masuk memakai kode `123456`.
- Ganti sandi semua operator (kata sandi bawaan `operator123`): `docker run --rm php:8.3-cli php -r "echo password_hash('sandi-baru', PASSWORD_DEFAULT);"` lalu isi kolom `operator.password_hash`.
- Isi `APP_KEY` dengan nilai acak.
- Gunakan HTTPS, dan jangan buka port database (3306) ke internet.
- Sambungkan pengiriman OTP/WhatsApp sungguhan (lihat `warga_kirim_otp()` di `api/warga.php`).



## Login via operator
operator@giwangan 
operator@sorosutan 
operator@pandeyan 
operator@warungboto
operator@mujamuju

password operator123

## login kecamatan
admin@kecamatan
password operator123