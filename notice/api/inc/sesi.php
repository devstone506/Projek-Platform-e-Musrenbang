<?php
// fungsi sesi.php : memastikan siapa yang sedang masuk dan apa saja yang boleh ia lakukan
declare(strict_types=1);
defined('NOTICE') || exit;

/* ---------- sesi & CSRF ---------- */
// Membuat dan memulai sesi agar server ingat kalau ada orang yang udah login, sekaligus membuat kode rahasia CSRF
function start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) return;
    session_name('notice_sid');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax', 'secure' => is_https()]);
    session_start();
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16));
}

// Memeriksa token csrf setiap kali ada data baru dikirim, supaya tidak ada situs jahat yang mengirim data palsu
function check_csrf(): void
{
    $t = (string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    if ($t === '' || !hash_equals((string)$_SESSION['csrf'], $t)) fail('Sesi tidak valid. Muat ulang halaman.', 403);
}

// Mengecek apakah saat ini ada warga atau petugas yang sedang login.
function sesi_warga(): ?array
{
    return $_SESSION['warga'] ?? null;
}

function sesi_petugas(): ?array
{
    return $_SESSION['petugas'] ?? null;
}

// semacam gerbang kalau misal belum login sehingga langsung ditolak dengan pesan "Masuk terlebih dahulu.".
function butuh_warga(): array
{
    $w = sesi_warga();
    if (!$w) fail('Masuk terlebih dahulu.', 401);
    return $w;
}

function butuh_petugas(): array
{
    $p = sesi_petugas();
    if (!$p) fail('Khusus petugas. Masuk terlebih dahulu.', 401);
    return $p;
}

/**
 * Peran petugas (kolom operator.peran), hanya dua:
 *   operator  satu kelurahan (username operator@<kelurahan>) -> HANYA panel Kelurahan miliknya sendiri
 *   admin     Kecamatan (username admin@kecamatan)           -> HANYA dasbor rekap Kecamatan, hanya melihat
 */

// Membedakan hak akses petugas
function dasbor_petugas(array $p): array
{
    return $p['peran'] === 'admin' ? ['bp'] : ['op'];
}

/** Boleh melihat rekap pada masing-masing kelurahan (admin Kecamatan). */
function lihat_semua_kelurahan(array $p): bool
{
    return $p['peran'] === 'admin';
}

/** khusus operator kelurahan bisa memverifikasi dan menambah usulan pemerintah, hanya untuk kelurahannya. Admin Kecamatan ditolak. */
function butuh_petugas_kelurahan(): array
{
    $p = butuh_petugas();
    if ($p['peran'] !== 'operator' || $p['id_kelurahan'] === null)
        fail('Akun admin Kecamatan hanya dapat melihat rekapitulasi, bukan memverifikasi atau menambah usulan.', 403);
    return $p;
}
