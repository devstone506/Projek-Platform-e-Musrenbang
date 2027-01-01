<?php
/* fungsi mulai.php : menyiapkan dan memanggil semua file yang dibutuhkan seperti koneksi.php, fungsi.php, sesi.php, potret.php, dan foto.php */

declare(strict_types=1);

define('NOTICE', 1);
require __DIR__ . '/koneksi.php';
require __DIR__ . '/fungsi.php';
require __DIR__ . '/sesi.php';
require __DIR__ . '/potret.php';
require __DIR__ . '/foto.php';

/* Jika tiba-tiba ada error , set_exception_handler akan mencatat error asli di buku log rahasia server, lalu menampilkan pesan error yang udah di kemas ke layar pengguna agar kode rahasia tidak bocor */
set_exception_handler(function (Throwable $e): void {
    if ($e instanceof PDOException) {
        error_log('[NOTICE] DB: ' . $e->getMessage());
        $konek = in_array((int)$e->getCode(), [2002, 1045, 1044, 1049], true);
        $pesan = $konek ? 'Database tidak terhubung.' : 'Terjadi kesalahan pada server.';
        // APP_DEBUG=1 di .env menambahkan penyebab asli ke respons. HANYA untuk komputer lokal.
        if (env('APP_DEBUG') === '1') respond(['ok' => false, 'error' => $pesan, 'detail' => $e->getMessage()], $konek ? 503 : 500);
        fail($pesan, $konek ? 503 : 500);
    }
    error_log('[NOTICE] ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
    fail('Terjadi kesalahan pada server.', 500);
});

send_security_headers(); // menyalakan keamanan
start_session(); // memulai sesi
