<?php
declare(strict_types=1);
/**
 * NOTICE · api/voting.php   (tabel: voting)
 * POST voting.php?aksi=dukung   warga mendukung satu usulan (1 NIK = 1 dukungan per usulan),
 *                               hanya usulan di kelurahan warga itu sendiri (sesuai alamat NIK di tabel warga)
 */
require __DIR__ . '/inc/mulai.php';

// Hanya bisa dipakai warga yang sudah login dan memastikan usulan berstatus 'disetujui' dan berada di kelurahan yang sama dengan alamat NIK warga tersebut.
function voting_dukung(array $in): never
{
    $w = butuh_warga();
    $id = (int)($in['id'] ?? 0);
    $u = q("SELECT id_kelurahan FROM usulan WHERE id_usulan=? AND status_verifikasi='disetujui'", [$id])->fetch();
    if (!$u) fail('Usulan tidak ditemukan atau belum dibuka untuk voting.', 404);
    if ((int)$u['id_kelurahan'] !== (int)$w['id_kelurahan'])
        fail('Anda hanya dapat mendukung usulan di Kelurahan ' . $w['kel'] . ', sesuai alamat pada NIK Anda.', 403);
    try {
        q('INSERT INTO voting (status_otp,tanggal_dukungan,nik,id_usulan) VALUES (1,?,?,?)', [date('Y-m-d'), $w['nik'], $id]);
    } catch (PDOException $e) {
        if ($e->getCode() !== '23000') throw $e; // 23000 = sudah mendukung (kunci unik nik+usulan)
    }
    kirim_snapshot();
}


switch (tentukan_aksi('POST', ['dukung'])) {
    case 'dukung': voting_dukung(read_json());
}
