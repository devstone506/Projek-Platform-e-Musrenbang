<?php
declare(strict_types=1);
defined('NOTICE') || exit;

/**
 * NOTICE · api/inc/fungsi.php
 * Fungsi bantu: respons JSON, validasi input, pembatas percobaan, format rupiah, penentu aksi.
 */

date_default_timezone_set('Asia/Jakarta');

/* ---------- HTTP ---------- */
function send_security_headers(): void
{
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: same-origin');
}

function respond(array $d, int $code = 200): never
{
    http_response_code($code);
    echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function fail(string $msg, int $code = 400): never
{
    respond(['ok' => false, 'error' => $msg], $code);
}

function read_json(): array
{
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') return [];
    $raw = file_get_contents('php://input');
    if ($raw === '' || $raw === false) return [];
    $j = json_decode($raw, true);
    if (!is_array($j)) fail('Format data tidak valid.');
    return $j;
}

function is_https(): bool
{
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || strtolower($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
}

function client_ip(): string
{
    return substr((string)($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0'), 0, 45);
}

/* ---------- validasi input ---------- */
function str_in(array $in, string $k, int $max, bool $wajib = true): string
{
    $v = $in[$k] ?? '';
    if (!is_string($v)) fail('Data tidak valid.');
    $v = trim($v);
    if ($wajib && $v === '') fail("Kolom $k wajib diisi.");
    if (u_len($v) > $max) fail("Kolom $k maksimal $max karakter.");
    return $v;
}

function digits(string $s): string
{
    return preg_replace('/\D+/', '', $s) ?? '';
}

/* mbstring tidak selalu terpasang: pakai cadangan berbasis PCRE */
function u_len(string $s): int
{
    return function_exists('mb_strlen') ? mb_strlen($s) : (int)preg_match_all('/./us', $s);
}

function u_sub(string $s, int $n): string
{
    return function_exists('mb_substr') ? mb_substr($s, 0, $n) : implode('', array_slice(preg_split('//u', $s, -1, PREG_SPLIT_NO_EMPTY) ?: [], 0, $n));
}

/** Samakan format nomor: +62812.. / 62812.. / 0812.. -> 0812.. */
function norm_hp(string $s): string
{
    $d = digits($s);
    if (str_starts_with($d, '62')) $d = '0' . substr($d, 2);
    return $d;
}

/* ---------- pembatas percobaan ---------- */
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

function rupiah(int $n): string
{
    return 'Rp ' . number_format($n, 0, ',', '.');
}

/**
 * Pastikan metode HTTP dan ?aksi= valid, lalu kembalikan nama aksinya.
 * Metode POST otomatis diperiksa token CSRF-nya.
 */
function tentukan_aksi(string $metode, array $boleh): string
{
    if ($_SERVER['REQUEST_METHOD'] !== $metode) fail('Metode tidak diizinkan.', 405);
    $aksi = (string)($_GET['aksi'] ?? '');
    if (!in_array($aksi, $boleh, true)) fail('Aksi tidak dikenal.', 404);
    if ($metode === 'POST') check_csrf();
    return $aksi;
}
