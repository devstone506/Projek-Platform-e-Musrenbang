<?php
declare(strict_types=1);
/**
 * NOTICE · api/data.php
 * GET  data.php   -> potret data yang boleh dilihat sesi ini (usulan, notifikasi, riwayat, pengguna) + token CSRF.
 */
require __DIR__ . '/inc/mulai.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') fail('Metode tidak diizinkan.', 405);
kirim_snapshot();
