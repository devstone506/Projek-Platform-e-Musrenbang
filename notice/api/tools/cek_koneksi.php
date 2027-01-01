<?php
declare(strict_types=1);
/**
 * NOTICE · api/tools/cek_koneksi.php
 * Memeriksa .env dan koneksi database, lalu menjelaskan penyebab kegagalan.
 *
 * Laragon : buka Terminal Laragon, lalu    cd C:\laragon\www\notice   &   php api\tools\cek_koneksi.php
 * XAMPP   : C:\xampp\php\php.exe api\tools\cek_koneksi.php   (dijalankan dari folder proyek)
 * Docker  : docker exec -it emusrenbang_web php api/tools/cek_koneksi.php
 */

// fungsi cek_koneksi.php : mengecek apakah aplikasi sudah siap terhubung ke database. kalau gagal, akan langsung memberi tahu penyebabnya
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
define('NOTICE', 1);
require __DIR__ . '/../inc/koneksi.php';

$root = dirname(__DIR__, 2);
$baris = fn(string $k, string $v) => print(str_pad($k, 20) . ': ' . $v . PHP_EOL);
$pass = (string)env('DB_PASS', '');

echo PHP_EOL . '== Pemeriksaan koneksi database NOTICE ==' . PHP_EOL;
$baris('PHP', PHP_VERSION . (PHP_VERSION_ID < 80100 ? '  <-- TERLALU LAMA, butuh 8.1 atau lebih baru' : ''));
$baris('Ekstensi pdo_mysql', extension_loaded('pdo_mysql') ? 'ada' : 'TIDAK ADA (aktifkan extension=pdo_mysql di php.ini)');
$baris('Folder proyek', $root);
$ada = is_file($root . '/.env');
$baris('File .env', $ada ? 'ditemukan' : 'TIDAK DITEMUKAN');
if (!$ada) {
    foreach (['.env.txt', '_env', 'env', '.env.example.txt'] as $salah) {
        if (is_file("$root/$salah")) echo "  ! Ada file \"$salah\", namanya salah. Ubah menjadi persis \".env\" (tanpa .txt)." . PHP_EOL;
    }
    echo "  ! Buat dengan menyalin .env.example menjadi .env di folder yang sama dengan index.html." . PHP_EOL;
    echo "    Windows menyembunyikan ekstensi: aktifkan View > Show > File name extensions di File Explorer." . PHP_EOL;
}
$baris('DB_HOST', (string)env('DB_HOST', 'db') . (env('DB_HOST') === null ? '  (bawaan, karena tidak ada di .env)' : ''));
$baris('DB_PORT', (string)env('DB_PORT', '3306'));
$baris('DB_NAME', (string)env('DB_NAME', 'db_emusrenbang'));
$baris('DB_USER', (string)env('DB_USER', '') ?: '(kosong)');
$baris('DB_PASS', $pass === '' ? '(kosong)' : '(terisi, ' . strlen($pass) . ' karakter)');
$baris('OTP_MODE', (string)env('OTP_MODE', 'gateway'));

$host = (string)env('DB_HOST', 'db');
$diDocker = is_file('/.dockerenv');
if (!$diDocker && in_array($host, ['db', 'emusrenbang_db'], true)) {
    echo PHP_EOL . "  ! DB_HOST=$host hanya berlaku di dalam Docker. Di Laragon/XAMPP isi DB_HOST=127.0.0.1" . PHP_EOL;
}

echo PHP_EOL . 'Mencoba menyambung ...' . PHP_EOL;
try {
    $pdo = db();
    echo 'BERHASIL tersambung ke server database.' . PHP_EOL;
    $wajib = ['kategori_usulan', 'kelurahan', 'notifikasi', 'operator', 'otp_warga', 'riwayat_keputusan', 'throttle', 'usulan', 'voting', 'warga'];
    $ada = array_column($pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_NUM), 0);
    $kurang = array_values(array_diff($wajib, $ada));
    if ($kurang) {
        echo 'GAGAL: tabel belum lengkap, kurang: ' . implode(', ', $kurang) . PHP_EOL;
        if ($ada) {
            echo '  -> Database berisi skema VERSI LAMA (init.sql yang asli). Hapus database ' . env('DB_NAME', 'db_emusrenbang') . PHP_EOL;
            echo '     (phpMyAdmin: pilih database > Operations > Drop the database), buat lagi dengan collation utf8mb4_unicode_ci,' . PHP_EOL;
            echo '     lalu Import db/init.sql dari folder proyek ini.' . PHP_EOL;
        } else {
            echo '  -> Database masih kosong. Import db/init.sql lewat phpMyAdmin (tab Import).' . PHP_EOL;
        }
        exit(1);
    }
    // Skema lama (dari init.sql asli) tidak punya kolom baru yang dipakai aplikasi
    $kolomBaru = ['usulan' => ['judul_usulan', 'catatan_verifikasi', 'jenis_pengusul', 'instansi_pengusul', 'sumber_program']];
    foreach ($kolomBaru as $tabel => $daftar) {
        $punya = array_column($pdo->query("SHOW COLUMNS FROM `$tabel`")->fetchAll(PDO::FETCH_NUM), 0);
        $hilang = array_values(array_diff($daftar, $punya));
        if ($hilang) {
            echo "GAGAL: skema database masih VERSI LAMA. Tabel $tabel tidak punya kolom: " . implode(', ', $hilang) . PHP_EOL;
            echo '  -> Hapus database ' . env('DB_NAME', 'db_emusrenbang') . ' (phpMyAdmin: pilih database > Operations > Drop the database),' . PHP_EOL;
            echo '     buat lagi (collation utf8mb4_unicode_ci), lalu Import db/init.sql dari folder proyek ini (bukan init.sql lama).' . PHP_EOL;
            exit(1);
        }
    }
    foreach (['usulan', 'warga', 'operator'] as $t) $baris("Baris di $t", (string)$pdo->query("SELECT COUNT(*) FROM `$t`")->fetchColumn());
    echo PHP_EOL . 'SEMUA BAIK. Buka api/data.php di browser, harus tampil {"ok":true ...}' . PHP_EOL;
} catch (Throwable $e) {
    $kode = (int)$e->getCode();
    echo 'GAGAL: ' . $e->getMessage() . PHP_EOL . PHP_EOL . 'Artinya: ';
    echo match (true) {
        $kode === 2002 => "server database tidak terjangkau di \"$host:" . env('DB_PORT', '3306') . "\".\n  -> Pastikan MySQL/MariaDB sudah dinyalakan (Laragon: Start All; XAMPP: Start di baris MySQL).\n  -> Pastikan DB_HOST benar (Laragon/XAMPP: 127.0.0.1) dan DB_PORT sama dengan port MySQL-nya (biasanya 3306)." . PHP_EOL,
        $kode === 1045 => "pengguna atau sandi salah.\n  -> Laragon/XAMPP bawaan: DB_USER=root dan DB_PASS dikosongkan. Jika MySQL-mu memakai sandi, isi DB_PASS dengan sandi itu." . PHP_EOL,
        $kode === 1049 => "database \"" . env('DB_NAME', 'db_emusrenbang') . "\" belum dibuat.\n  -> Di phpMyAdmin: New > nama db_emusrenbang > collation utf8mb4_unicode_ci > Create, lalu Import db/init.sql." . PHP_EOL,
        $kode === 1044 => "pengguna tidak punya hak atas database itu, ATAU database \"" . env('DB_NAME', 'db_emusrenbang') . "\" belum dibuat.\n  -> Cek nama database di phpMyAdmin dan samakan dengan DB_NAME. Belum ada? Buat lalu Import db/init.sql." . PHP_EOL,
        default => "lihat pesan di atas." . PHP_EOL,
    };
    exit(1);
}

/*
2002: Server MySQL/MariaDB belum nyala atau salah host/port.
1045: Username atau password database salah.
1049: Database belum dibuat.
1044: User tidak punya hak akses atau database belum ada.
*/