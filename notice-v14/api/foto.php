<?php
declare(strict_types=1);
/**
 * NOTICE · api/foto.php   (tabel: usulan_foto)
 * GET foto.php?id=<id_foto>   menyajikan satu foto usulan, HANYA bila sesi ini boleh melihat usulannya.
 * Aturannya sama persis dengan potret data (cakupan_usulan() di inc/potret.php): foto usulan "menunggu"
 * hanya terbuka bagi pengusulnya, operator kelurahan itu, dan admin Kecamatan.
 */
require __DIR__ . '/inc/mulai.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') fail('Metode tidak diizinkan.', 405);
// Satu halaman memuat beberapa foto sekaligus: lepas kunci sesi supaya permintaan tidak saling menunggu.
// ($_SESSION tetap bisa dibaca setelah ini, hanya tidak bisa ditulis.)
session_write_close();

$id = (int)($_GET['id'] ?? 0);
[$where, $args] = cakupan_usulan();
$f = null;
if ($id > 0) {
    $f = q("SELECT f.mime,f.isi FROM usulan_foto f JOIN usulan u ON u.id_usulan=f.id_usulan WHERE f.id_foto=? AND $where",
        array_merge([$id], $args))->fetch();
}
if (!$f) fail('Foto tidak ditemukan.', 404);

header_remove('Pragma');
header_remove('Expires');
header('Content-Type: ' . $f['mime']);
header('Content-Length: ' . strlen($f['isi']));
header('Cache-Control: private, max-age=3600'); // isi satu id foto tidak pernah berubah; "private" = tidak disimpan cache bersama
header("Content-Security-Policy: default-src 'none'; sandbox");
header('Content-Disposition: inline');
echo $f['isi'];
