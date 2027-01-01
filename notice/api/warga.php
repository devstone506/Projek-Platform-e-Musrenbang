<?php
declare(strict_types=1);
/**
 * NOTICE · api/warga.php   (tabel: warga, otp_warga)
 * POST warga.php?aksi=login            NIK + nomor WhatsApp; minta OTP bila perangkat belum terverifikasi
 * POST warga.php?aksi=kirim_otp        kirim kode OTP (maks 3x per hari)
 * POST warga.php?aksi=verifikasi_otp   cek kode OTP, masuk, tandai perangkat terverifikasi
 * POST warga.php?aksi=logout
 */
require __DIR__ . '/inc/mulai.php';

const OTP_BERLAKU_DETIK = 120;
const OTP_MAKS_PER_HARI = 3;
const OTP_MAKS_SALAH = 5;

/* ---------- cookie perangkat terverifikasi ---------- */
// Membuat tanda pengenal di browser warga yang berlaku 180 hari. Jadi kalau warga sudah pernah verifikasi OTP di HP/laptop itu, lain kali masuk tidak perlu minta OTP lagi.
function app_key(): string
{
    $k = env('APP_KEY');
    return $k ?: hash('sha256', 'notice|' . env('DB_PASS', '') . env('DB_ROOT_PASS', ''));
}

function cookie_perangkat(string $nik): string
{
    return $nik . '.' . hash_hmac('sha256', 'perangkat|' . $nik, app_key());
}

function perangkat_valid(string $nik): bool
{
    $c = (string)($_COOKIE['nt_dev'] ?? '');
    return $c !== '' && hash_equals(cookie_perangkat($nik), $c);
}

function set_cookie_perangkat(string $nik): void
{
    setcookie('nt_dev', cookie_perangkat($nik), ['expires' => time() + 86400 * 180, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax', 'secure' => is_https()]);
}

/* ---------- warga: NIK + nomor WhatsApp (+ OTP bila perangkat belum terverifikasi) ---------- */
// Menyimpan data warga (NIK, nama, kelurahan) ke sesi
function masuk_warga(array $row): void
{
    session_regenerate_id(true);
    unset($_SESSION['pend_nik']);
    $_SESSION['warga'] = ['nik' => $row['nik'], 'nama' => $row['nama_lengkap'], 'kel' => $row['nama_kelurahan'], 'id_kelurahan' => (int)$row['id_kelurahan']];
    unset($_SESSION['petugas']);
}

// Mengecek NIK dan nomor WhatsApp. Kalau perangkatnya sudah terverifikasi, langsung masuk. kalau belum, diarahkan ke tahap OTP
function warga_login(array $in): never
{
    $nik = digits(str_in($in, 'nik', 16));
    $hp = norm_hp(str_in($in, 'hp', 20));
    if (strlen($nik) !== 16) fail('NIK harus 16 digit.');
    if (strlen($hp) < 10) fail('Nomor HP belum valid.');

    // Dua pembatas: per NIK (5x) dan per alamat IP (60x). Per NIK saja tidak cukup untuk melindungi dari
    // penebakan, tetapi per IP saja akan memblokir semua orang yang berbagi satu IP (kantor kelurahan, Docker, NAT).
    $kunciNik = 'warga:' . client_ip() . ':' . $nik;
    $kunciIp = 'warga-ip:' . client_ip();
    throttle_cek($kunciNik, 5);
    throttle_cek($kunciIp, 60);
    $w = q('SELECT w.*,k.nama_kelurahan FROM warga w JOIN kelurahan k ON k.id_kelurahan=w.id_kelurahan WHERE w.nik=?', [$nik])->fetch();
    // pesan sama untuk NIK tak dikenal dan nomor tak cocok (mencegah penebakan NIK)
    if (!$w || norm_hp((string)$w['no_whatsapp']) !== $hp) {
        throttle_gagal($kunciNik, 900);
        throttle_gagal($kunciIp, 900);
        fail('NIK atau nomor WhatsApp tidak terdaftar.', 401);
    }
    throttle_bersih($kunciNik);

    if ((int)$w['status_verifikasi_otp'] === 1 && perangkat_valid($nik)) {
        masuk_warga($w);
        kirim_snapshot(['status' => 'ok', 'pesan' => 'Perangkat sudah terverifikasi, tanpa OTP']);
    }
    $_SESSION['pend_nik'] = $nik;
    respond(['ok' => true, 'status' => 'otp', 'terkirim' => otp_hari_ini($nik)]);
}

/* ---------- kirim pesan WhatsApp lewat Fonnte ---------- */
// Menghubungkan server ke layanan WhatsApp Fonnte untuk mengirim pesan berisi kode OTP ke nomor warga
function kirim_fonnte(string $target, string $pesan): void
{
    $token = env('FONNTE_TOKEN');
    if (!$token) fail('FONNTE_TOKEN belum diisi di file .env.', 501);

    $ch = curl_init('https://api.fonnte.com/send');
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => ['target' => $target, 'message' => $pesan, 'countryCode' => '62'],
        CURLOPT_HTTPHEADER => ['Authorization: ' . $token],
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_TIMEOUT => 20,
    ]);
    $hasil = curl_exec($ch);
    $galat = curl_error($ch);
    curl_close($ch);

    $j = is_string($hasil) ? json_decode($hasil, true) : null;
    if (!is_array($j) || empty($j['status'])) {
        error_log('[NOTICE][Fonnte] ' . ($galat ?: (string)$hasil));
        fail('Kode OTP gagal dikirim. Coba lagi sebentar.', 502);
    }
}

// Menghitung berapa kali warga sudah meminta OTP hari ini (dibatasi maksimal 3 kali per hari)
function otp_hari_ini(string $nik): int
{
    return (int)q('SELECT COUNT(*) FROM otp_warga WHERE nik=? AND dibuat_pada>=?', [$nik, date('Y-m-d 00:00:00')])->fetchColumn();
}

// Membuat kode OTP acak 6 digit (berlaku 2 menit), mengirimkannya, lalu menyimpan versi acaknya (password_hash) ke tabel otp_warga
function warga_kirim_otp(array $in): never
{
    $nik = (string)($_SESSION['pend_nik'] ?? '');
    if ($nik === '') fail('Mulai dari halaman masuk.', 401);
    $kanal = str_in($in, 'kanal', 20);
    if (!in_array($kanal, ['WhatsApp', 'SMS', 'Email'], true)) fail('Kanal tidak dikenal.');
    if (otp_hari_ini($nik) >= OTP_MAKS_PER_HARI) fail('Batas 3x OTP per hari tercapai. Coba lagi besok.', 429);

    $mode = env('OTP_MODE', 'gateway');
    if ($mode === 'dev') {
        $kode = '123456'; // HANYA untuk pengembangan
    } elseif ($mode === 'log') {
        $kode = (string)random_int(100000, 999999);
        error_log("[NOTICE][OTP] nik=$nik kanal=$kanal kode=$kode");
    } else {
        if ($kanal !== 'WhatsApp') fail('Saat ini kode OTP hanya bisa dikirim lewat WhatsApp.');
        $kode = (string)random_int(100000, 999999);
        $hp = (string)q('SELECT no_whatsapp FROM warga WHERE nik=?', [$nik])->fetchColumn();
        kirim_fonnte(norm_hp($hp), "Kode OTP NOTICE Anda: $kode\nBerlaku 2 menit. Jangan berikan kode ini kepada siapa pun.");
    }
    $now = time();
    q('INSERT INTO otp_warga (nik,kanal,kode_hash,dibuat_pada,kadaluarsa_pada) VALUES (?,?,?,?,?)',
        [$nik, $kanal, password_hash($kode, PASSWORD_DEFAULT), date('Y-m-d H:i:s', $now), date('Y-m-d H:i:s', $now + OTP_BERLAKU_DETIK)]);
    respond(['ok' => true, 'detik' => OTP_BERLAKU_DETIK, 'terkirim' => otp_hari_ini($nik)]);
}

// Mengecek kode OTP yang diketik warga (maksimal 5x salah). Kalau benar, menandai OTP sudah dipakai, menandai warga terverifikasi, me-login-kan warga, dan memasang cookie perangkat
function warga_verifikasi_otp(array $in): never
{
    $nik = (string)($_SESSION['pend_nik'] ?? '');
    if ($nik === '') fail('Mulai dari halaman masuk.', 401);
    $kode = digits(str_in($in, 'kode', 12));
    $o = q('SELECT * FROM otp_warga WHERE nik=? AND dipakai=0 ORDER BY id_otp DESC LIMIT 1', [$nik])->fetch();
    if (!$o || strtotime($o['kadaluarsa_pada']) < time()) fail('Kode kedaluwarsa. Kirim ulang kode.');
    if ((int)$o['percobaan'] >= OTP_MAKS_SALAH) fail('Terlalu banyak salah. Kirim ulang kode.', 429);
    if (!password_verify($kode, $o['kode_hash'])) {
        q('UPDATE otp_warga SET percobaan=percobaan+1 WHERE id_otp=?', [$o['id_otp']]);
        fail('Kode OTP salah.');
    }
    q('UPDATE otp_warga SET dipakai=1 WHERE id_otp=?', [$o['id_otp']]);
    q('UPDATE warga SET status_verifikasi_otp=1 WHERE nik=?', [$nik]);
    $w = q('SELECT w.*,k.nama_kelurahan FROM warga w JOIN kelurahan k ON k.id_kelurahan=w.id_kelurahan WHERE w.nik=?', [$nik])->fetch();
    masuk_warga($w);
    set_cookie_perangkat($nik);
    kirim_snapshot(['status' => 'ok']);
}

// Menghapus sesi warga dan mengembalikan tampilan ke mode pengunjung
function warga_logout(array $in): never
{
    unset($_SESSION['warga'], $_SESSION['pend_nik']);
    session_regenerate_id(true);
    kirim_snapshot();
}

switch (tentukan_aksi('POST', ['login', 'kirim_otp', 'verifikasi_otp', 'logout'])) {
    case 'login': warga_login(read_json());
    case 'kirim_otp': warga_kirim_otp(read_json());
    case 'verifikasi_otp': warga_verifikasi_otp(read_json());
    case 'logout': warga_logout(read_json());
}
