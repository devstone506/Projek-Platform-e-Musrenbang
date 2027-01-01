<?php
/* fungsi koneksi.php : membuka jalur ke database MariaDB */

declare(strict_types=1);
defined('NOTICE') || exit;

/* ---------- konfigurasi (.env atau variabel lingkungan) ---------- */

/*membaca file .env yang bersifat rahasia agar data-data yang sensitif tidak ditulis sembarangan di dalam kode.*/
function env(string $k, ?string $d = null): ?string
{
    static $file = null;
    if ($file === null) {
        $file = [];
        $p = dirname(__DIR__, 2) . '/.env';
        if (is_file($p)) {
            foreach (file($p, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $l) {
                $l = trim($l); // trim juga membuang \r (file .env berakhiran CRLF)
                if ($l === '' || $l[0] === '#' || !str_contains($l, '=')) continue;
                [$a, $b] = explode('=', $l, 2);
                $b = trim($b);
                if (strlen($b) >= 2 && ($b[0] === '"' || $b[0] === "'") && substr($b, -1) === $b[0]) $b = substr($b, 1, -1);
                $file[trim($a)] = $b;
            }
        }
    }
    $v = getenv($k);
    if ($v !== false && $v !== '') return $v;
    return $file[$k] ?? $d;
}

/* Membuka pintu koneksi ke database menggunakan PDO */
function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
            env('DB_HOST', 'db'), env('DB_PORT', '3306'), env('DB_NAME', 'db_emusrenbang'));
        $pdo = new PDO($dsn, (string)env('DB_USER', ''), (string)env('DB_PASS', ''), [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    }
    return $pdo;
}

/* cara singkat untuk menjalankan perintah SQL dengan cara yang aman dari peretasan SQL Injection */
function q(string $sql, array $args = []): PDOStatement
{
    $st = db()->prepare($sql);
    $st->execute($args);
    return $st;
}
