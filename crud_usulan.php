<?php
function ranking_usulan(PDO $pdo): array {
    return $pdo->query("SELECT u.id_usulan, u.deskripsi_usulan, u.lokasi_detail, u.status_verifikasi,
        w.nama_lengkap, k.nama_kelurahan, c.nama_kategori,
        (SELECT COUNT(*) FROM voting v WHERE v.id_usulan = u.id_usulan) AS dukungan
        FROM usulan u
        JOIN warga w ON w.nik = u.nik
        JOIN kelurahan k ON k.id_kelurahan = u.id_kelurahan
        JOIN kategori_usulan c ON c.id_kategori = u.id_kategori
        ORDER BY dukungan DESC, u.tanggal_usulan DESC")->fetchAll();
}

function warga_terverifikasi(PDO $pdo, string $nik): bool {
    $st = $pdo->prepare("SELECT 1 FROM warga WHERE nik = ? AND status_verifikasi_otp = 1");
    $st->execute([$nik]);
    return (bool) $st->fetchColumn();
}
