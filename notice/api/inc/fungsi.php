<?php
/* fungsi fungsi.php :  */
declare(strict_types=1);
defined('NOTICE') || exit;

date_default_timezone_set('Asia/Jakarta');

/* ---------- HTTP ---------- */
/* Memberi tahu browser bahwa data yang dikirim berformat JSON dan memasang pengaman dasar */
function send_security_headers(): void
{
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: same-origin');
}

/* Mengirim balasan ke browser—respond untuk sukses */
function respond(array $d, int $code = 200): never
{
    http_response_code($code);
    echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

/* Mengirim balasan ke browser—respond fail kalau pesan gagal/error */
function fail(string $msg, int $code = 400): never
{
    respond(['ok' => false, 'error' => $msg], $code);
}

/* Membaca data yang dikirim dari browser seperti saat tombol simpan/kirim diklik */
function read_json(): array
{
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') return [];
    $raw = file_get_contents('php://input');
    if ($raw === '' || $raw === false) return [];
    $j = json_decode($raw, true);
    if (!is_array($j)) fail('Format data tidak valid.');
    return $j;
}

// Mengecek apakah koneksi aman (HTTPS)
function is_https(): bool
{
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || strtolower($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
}

// mencatat alamat IP pengunjung.
function client_ip(): string
{
    return substr((string)($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0'), 0, 45);
}

/* ---------- validasi input ---------- */
// Memastikan teks yang diisi tidak kosong khususnya yang diwajibakn untuk diisi dan tidak melebihi batas panjang huruf
function str_in(array $in, string $k, int $max, bool $wajib = true): string
{
    $v = $in[$k] ?? '';
    if (!is_string($v)) fail('Data tidak valid.');
    $v = trim($v);
    if ($wajib && $v === '') fail("Kolom $k wajib diisi.");
    if (u_len($v) > $max) fail("Kolom $k maksimal $max karakter.");
    return $v;
}

// Membuang huruf/spasi yang tidak perlu
function digits(string $s): string
{
    return preg_replace('/\D+/', '', $s) ?? '';
}

/* mbstring tidak selalu terpasang: pakai cadangan berbasis PCRE */
// Menghitung panjang teks dan memotong teks dengan aman (termasuk karakter khusus/emoji).
function u_len(string $s): int
{
    return function_exists('mb_strlen') ? mb_strlen($s) : (int)preg_match_all('/./us', $s);
}

function u_sub(string $s, int $n): string
{
    return function_exists('mb_substr') ? mb_substr($s, 0, $n) : implode('', array_slice(preg_split('//u', $s, -1, PREG_SPLIT_NO_EMPTY) ?: [], 0, $n));
}

/** menyeragamkan format nomor HP */
function norm_hp(string $s): string
{
    $d = digits($s);
    if (str_starts_with($d, '62')) $d = '0' . substr($d, 2);
    return $d;
}

/* ---------- pembatas percobaan ---------- */
// Mencegah orang untuk menebak password atau mengirim OTP berkali-kali. Jika sudah terlalu sering gagal, akan diblokir sementara.
function throttle_cek(string $key, int $max): void
{
    $r = q('SELECT jumlah FROM throttle WHERE kunci=? AND reset_pada>?', [$key, date('Y-m-d H:i:s')])->fetchColumn();
    if ($r !== false && (int)$r >= $max) fail('Terlalu banyak percobaan. Coba lagi beberapa menit lagi.', 429);
}

function throttle_gagal(string $key, int $jendelaDetik): void
{
    $now = date('Y-m-d H:i:s');
    $baru = date('Y-m-d H:i:s', time() + $jendelaDetik);
    q('INSERT INTO throttle (kunci,jumlah,reset_pada) VALUES (?,1,?)
       ON DUPLICATE KEY UPDATE jumlah=IF(reset_pada<?,1,jumlah+1), reset_pada=IF(reset_pada<?,?,reset_pada)',
        [$key, $baru, $now, $now, $baru]);
}

function throttle_bersih(string $key): void
{
    q('DELETE FROM throttle WHERE kunci=?', [$key]);
}

// Mengubah angka biasa menjadi format uang
function rupiah(int $n): string
{
    return 'Rp ' . number_format($n, 0, ',', '.');
}

// Mengecek apakah alamat yang diakses benar (GET/POST dan ?aksi=...) sekaligus mengecek token keamanan CSRF.
function tentukan_aksi(string $metode, array $boleh): string
{
    if ($_SERVER['REQUEST_METHOD'] !== $metode) fail('Metode tidak diizinkan.', 405);
    $aksi = (string)($_GET['aksi'] ?? '');
    if (!in_array($aksi, $boleh, true)) fail('Aksi tidak dikenal.', 404);
    if ($metode === 'POST') check_csrf();
    return $aksi;
}
