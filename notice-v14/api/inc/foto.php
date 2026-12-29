<?php
declare(strict_types=1);
defined('NOTICE') || exit;

/**
 * NOTICE · api/inc/foto.php   (tabel: usulan_foto)
 * Foto usulan: periksa kiriman (data URL base64 dari browser), simpan, dan daftar id foto per usulan.
 * Browser sudah mengecilkan foto (js/foto.js), tetapi server memeriksa ulang semuanya: jumlah, ukuran,
 * dan isi file yang sebenarnya (bukan sekadar klaim tipe dari browser).
 */

const FOTO_MAKS_JUMLAH = 3;
const FOTO_MAKS_BYTE = 819200; // 800 KB per foto (setelah dikecilkan browser)
const FOTO_MAKS_SISI = 4096; // piksel, sisi terpanjang
const FOTO_AWALAN = ['data:image/jpeg;base64,', 'data:image/png;base64,', 'data:image/webp;base64,'];
const FOTO_MIME = ['image/jpeg', 'image/png', 'image/webp'];

/** Ambil dan periksa foto dari badan JSON (kunci "foto": daftar data URL). Mengembalikan [['mime'=>, 'isi'=>], ...]. */
function foto_baca(array $in): array
{
    $daftar = $in['foto'] ?? [];
    if (!is_array($daftar) || !array_is_list($daftar)) fail('Data foto tidak valid.');
    if (count($daftar) > FOTO_MAKS_JUMLAH) fail('Foto maksimal ' . FOTO_MAKS_JUMLAH . ' per usulan.');

    $hasil = [];
    foreach ($daftar as $i => $d) {
        $no = $i + 1;
        if (!is_string($d)) fail("Foto ke-$no tidak valid.");
        $b64 = null;
        foreach (FOTO_AWALAN as $awal) {
            if (str_starts_with($d, $awal)) {
                $b64 = substr($d, strlen($awal));
                break;
            }
        }
        if ($b64 === null || $b64 === '') fail("Foto ke-$no harus berformat JPG, PNG, atau WebP.");
        if (strlen($b64) > (int)(FOTO_MAKS_BYTE * 4 / 3) + 8) fail("Foto ke-$no terlalu besar (maksimal 800 KB setelah dikecilkan).");
        $bin = base64_decode($b64, true);
        if ($bin === false || $bin === '') fail("Foto ke-$no rusak. Pilih foto lain.");
        if (strlen($bin) > FOTO_MAKS_BYTE) fail("Foto ke-$no terlalu besar (maksimal 800 KB setelah dikecilkan).");

        // Tipe diambil dari ISI file, bukan dari awalan data URL yang bisa dipalsukan.
        $info = @getimagesizefromstring($bin);
        if ($info === false || !in_array($info['mime'] ?? '', FOTO_MIME, true)) fail("Foto ke-$no bukan gambar JPG, PNG, atau WebP yang sah.");
        if ($info[0] < 1 || $info[1] < 1 || $info[0] > FOTO_MAKS_SISI || $info[1] > FOTO_MAKS_SISI) fail("Foto ke-$no berukuran tidak wajar.");

        $hasil[] = ['mime' => $info['mime'], 'isi' => $bin];
    }
    return $hasil;
}

/** Simpan foto yang sudah lolos foto_baca() untuk satu usulan. Panggil di dalam transaksi bersama INSERT usulan. */
function foto_simpan(int $idUsulan, array $fotos): void
{
    foreach ($fotos as $f) {
        $st = db()->prepare('INSERT INTO usulan_foto (id_usulan,mime,ukuran,isi,dibuat_pada) VALUES (?,?,?,?,?)');
        $st->bindValue(1, $idUsulan, PDO::PARAM_INT);
        $st->bindValue(2, $f['mime']);
        $st->bindValue(3, strlen($f['isi']), PDO::PARAM_INT);
        $st->bindValue(4, $f['isi'], PDO::PARAM_LOB);
        $st->bindValue(5, date('Y-m-d H:i:s'));
        $st->execute();
    }
}

/** Peta id_usulan => [id_foto, ...] (hanya id, bukan isinya: isi diambil lewat api/foto.php). */
function foto_daftar(array $idUsulan): array
{
    if (!$idUsulan) return [];
    $tanda = implode(',', array_fill(0, count($idUsulan), '?'));
    try {
        $rows = q("SELECT id_usulan,id_foto FROM usulan_foto WHERE id_usulan IN ($tanda) ORDER BY id_foto", array_values($idUsulan))->fetchAll();
    } catch (PDOException $e) {
        // Tabel belum ada = migrasi belum dijalankan. Jangan matikan seluruh aplikasi hanya karena foto.
        if ($e->getCode() !== '42S02') throw $e;
        error_log('[NOTICE] Tabel usulan_foto belum ada. Jalankan db/migrasi-foto-usulan.sql');
        return [];
    }
    $peta = [];
    foreach ($rows as $r) $peta[(int)$r['id_usulan']][] = (int)$r['id_foto'];
    return $peta;
}
