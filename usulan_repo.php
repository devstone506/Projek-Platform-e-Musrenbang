<?php
declare(strict_types=1);

// Ambil semua usulan beserta JOIN ke warga, kategori, kelurahan, dan hitung jumlah voting
function usulan_semua(PDO $pdo, ?string $status = null): array
{
    $sql = "SELECT u.id_usulan, u.deskripsi_usulan, u.lokasi_detail, u.estimasi_anggaran,
                   u.status_verifikasi, u.tanggal_usulan, u.tanggal_verifikasi,
                   w.nama_lengkap AS pengaju, k.nama_kategori, kl.nama_kelurahan,
                   COUNT(v.id_voting) AS jumlah_suara
            FROM usulan u
            JOIN warga w           ON u.nik = w.nik
            JOIN kategori_usulan k ON u.id_kategori = k.id_kategori
            JOIN kelurahan kl      ON u.id_kelurahan = kl.id_kelurahan
            LEFT JOIN voting v     ON u.id_usulan = v.id_usulan";

    $params = [];
    if ($status !== null) {
        $sql .= " WHERE u.status_verifikasi = :status";
        $params[':status'] = $status;
    }

    $sql .= " GROUP BY u.id_usulan, u.deskripsi_usulan, u.lokasi_detail, u.estimasi_anggaran,
                       u.status_verifikasi, u.tanggal_usulan, u.tanggal_verifikasi,
                       w.nama_lengkap, k.nama_kategori, kl.nama_kelurahan
              ORDER BY jumlah_suara DESC, u.tanggal_usulan DESC";

    $st = $pdo->prepare($sql);
    $st->execute($params);
    return $st->fetchAll();
}

// Cari satu usulan berdasarkan id_usulan
function usulan_cari(PDO $pdo, int $id): ?array
{
    $st = $pdo->prepare("SELECT * FROM usulan WHERE id_usulan = :id");
    $st->execute([':id' => $id]);
    return $st->fetch() ?: null;
}

// Tambah usulan baru oleh warga (INSERT)
function usulan_tambah(PDO $pdo, array $data): int
{
    $sql = "INSERT INTO usulan (deskripsi_usulan, lokasi_detail, estimasi_anggaran,
                                status_verifikasi, tanggal_usulan, nik, id_kelurahan, id_kategori)
            VALUES (:deskripsi, :lokasi, :anggaran, 'menunggu', CURDATE(), :nik, :kelurahan, :kategori)";
    $st = $pdo->prepare($sql);
    $st->execute([
        ':deskripsi' => $data['deskripsi_usulan'],
        ':lokasi'    => $data['lokasi_detail'],
        ':anggaran'  => $data['estimasi_anggaran'],
        ':nik'       => $data['nik'],
        ':kelurahan' => $data['id_kelurahan'],
        ':kategori'  => $data['id_kategori'],
    ]);
    return (int) $pdo->lastInsertId();
}

// Verifikasi usulan oleh operator (UPDATE)
function usulan_verifikasi(PDO $pdo, int $id, string $status, int $idOperator, ?float $anggaran): void
{
    $sql = "UPDATE usulan
            SET status_verifikasi = :status,
                tanggal_verifikasi = CURDATE(),
                id_operator = :operator,
                estimasi_anggaran = COALESCE(:anggaran, estimasi_anggaran)
            WHERE id_usulan = :id";
    $st = $pdo->prepare($sql);
    $st->execute([
        ':status'   => $status,
        ':operator' => $idOperator,
        ':anggaran' => $anggaran,
        ':id'       => $id,
    ]);
}

// Hapus usulan (DELETE)
function usulan_hapus(PDO $pdo, int $id): void
{
    $st = $pdo->prepare("DELETE FROM usulan WHERE id_usulan = :id");
    $st->execute([':id' => $id]);
}

// Tambah suara voting warga
function voting_tambah(PDO $pdo, string $nik, int $idUsulan): int
{
    $st = $pdo->prepare("INSERT INTO voting (status_otp, nik, id_usulan) VALUES (1, :nik, :id_usulan)");
    $st->execute([
        ':nik'       => $nik,
        ':id_usulan' => $idUsulan,
    ]);
    return (int) $pdo->lastInsertId();
}

// Ambil daftar kelurahan dan kategori usulan untuk dropdown front-end
function master_data(PDO $pdo): array
{
    $kelurahan = $pdo->query("
        SELECT id_kelurahan, nama_kelurahan
        FROM kelurahan
        ORDER BY nama_kelurahan ASC
    ")->fetchAll();

    $kategori = $pdo->query("
        SELECT id_kategori, nama_kategori
        FROM kategori_usulan
        ORDER BY nama_kategori ASC
    ")->fetchAll();

    return [
        'kelurahan' => $kelurahan,
        'kategori'  => $kategori,
    ];
}

// Rekapitulasi global, per kelurahan, per kategori, dan peringkat suara terbanyak
function usulan_rekap(PDO $pdo): array
{
    // 1. Ringkasan angka global
    $ringkasan = $pdo->query("
        SELECT
            COUNT(*) AS total_usulan,
            SUM(CASE WHEN status_verifikasi = 'disetujui' THEN 1 ELSE 0 END) AS total_disetujui,
            SUM(CASE WHEN status_verifikasi = 'menunggu' THEN 1 ELSE 0 END) AS total_menunggu,
            SUM(CASE WHEN status_verifikasi = 'ditolak' THEN 1 ELSE 0 END) AS total_ditolak,
            COALESCE(SUM(CASE WHEN status_verifikasi = 'disetujui' THEN estimasi_anggaran ELSE 0 END), 0) AS total_anggaran_disetujui
        FROM usulan
    ")->fetch();

    // 2. Rekap per kelurahan
    $perKelurahan = $pdo->query("
        SELECT kl.id_kelurahan, kl.nama_kelurahan,
               COUNT(u.id_usulan) AS jumlah_usulan,
               COALESCE(SUM(CASE WHEN u.status_verifikasi = 'disetujui' THEN u.estimasi_anggaran ELSE 0 END), 0) AS anggaran_disetujui
        FROM kelurahan kl
        LEFT JOIN usulan u ON kl.id_kelurahan = u.id_kelurahan
        GROUP BY kl.id_kelurahan, kl.nama_kelurahan
        ORDER BY jumlah_usulan DESC
    ")->fetchAll();

    // 3. Rekap per kategori
    $perKategori = $pdo->query("
        SELECT k.id_kategori, k.nama_kategori,
               COUNT(u.id_usulan) AS jumlah_usulan,
               COALESCE(SUM(CASE WHEN u.status_verifikasi = 'disetujui' THEN u.estimasi_anggaran ELSE 0 END), 0) AS anggaran_disetujui
        FROM kategori_usulan k
        LEFT JOIN usulan u ON k.id_kategori = u.id_kategori
        GROUP BY k.id_kategori, k.nama_kategori
        ORDER BY jumlah_usulan DESC
    ")->fetchAll();

    // 4. Peringkat 5 usulan disetujui dengan suara terbanyak
    $peringkatPrioritas = $pdo->query("
        SELECT u.id_usulan, u.deskripsi_usulan, u.estimasi_anggaran,
               kl.nama_kelurahan, k.nama_kategori,
               COUNT(v.id_voting) AS total_suara
        FROM usulan u
        JOIN kelurahan kl ON u.id_kelurahan = kl.id_kelurahan
        JOIN kategori_usulan k ON u.id_kategori = k.id_kategori
        LEFT JOIN voting v ON u.id_usulan = v.id_usulan
        WHERE u.status_verifikasi = 'disetujui'
        GROUP BY u.id_usulan, u.deskripsi_usulan, u.estimasi_anggaran, kl.nama_kelurahan, k.nama_kategori
        ORDER BY total_suara DESC, u.id_usulan ASC
        LIMIT 5
    ")->fetchAll();

    return [
        'ringkasan'           => $ringkasan,
        'per_kelurahan'       => $perKelurahan,
        'per_kategori'        => $perKategori,
        'peringkat_prioritas' => $peringkatPrioritas,
    ];
}