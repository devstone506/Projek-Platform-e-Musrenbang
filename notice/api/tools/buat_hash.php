<?php
// Pemakaian (di terminal):  php api/tools/buat_hash.php 'kata-sandi-baru'
// Hasilnya ditempel ke kolom operator.password_hash.

if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
$pw = $argv[1] ?? '';
if (strlen($pw) < 8) { fwrite(STDERR, "Kata sandi minimal 8 karakter.\n"); exit(1); }
echo password_hash($pw, PASSWORD_DEFAULT), PHP_EOL;
