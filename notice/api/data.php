<?php
declare(strict_types=1);
/*
fungsi data.php : menerima permintaan GET lalu langsung memanggil kirim_snapshot() untuk mengirim semua data yang boleh dilihat pengunjung saat ini (daftar usulan, kelurahan, kategori, notifikasi, riwayat, plus token keamanan CSRF).
*/
require __DIR__ . '/inc/mulai.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') fail('Metode tidak diizinkan.', 405);
kirim_snapshot();
