<?php
// fungsi foto.php : saat warga melampirkan foto pada usulan, file ini bertugas untuk melakukan pemeriksaan
declare(strict_types=1);
defined('NOTICE') || exit;

const FOTO_MAKS_JUMLAH = 3;
const FOTO_MAKS_BYTE = 819200; // 800 KB per foto (setelah dikecilkan browser)
const FOTO_MAKS_SISI = 4096; // piksel, sisi terpanjang
const FOTO_AWALAN = ['data:image/jpeg;base64,', 'data:image/png;base64,', 'data:image/webp;base64,'];
const FOTO_MIME = ['image/jpeg', 'image/png', 'image/webp'];

// Memeriksa kiriman foto dari browser dan memeriksa isi asli filenya untuk memastikan itu benar-benar gambar JPG/PNG/WebP, bukan file virus yang diganti namanya jadi .jpg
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

// Menyimpan foto yang sudah lolos pemeriksaan ke dalam tabel usulan_foto di database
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

// Mengambil daftar nomor ID foto saja, bukan isi gambarnya langsung agar loading halaman daftar usulan tetap ringan.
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
