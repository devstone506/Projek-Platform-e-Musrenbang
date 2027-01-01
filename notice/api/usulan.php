<?php
declare(strict_types=1);
/**
 * NOTICE · api/usulan.php   (tabel: usulan)
 * POST usulan.php?aksi=tambah              usulan baru dari warga (status 'menunggu'), boleh membawa foto (maks. 3, lihat inc/foto.php)
 * POST usulan.php?aksi=tambah_pemerintah   usulan dari instansi pemerintah (langsung 'disetujui'), hanya untuk kelurahan operator sendiri, foto opsional
 * POST usulan.php?aksi=putuskan            keputusan verifikasi: terverifikasi / revisi / ditolak
 */
require __DIR__ . '/inc/mulai.php';

/* ---------- usulan ---------- */
// Mencari nomor ID kategori berdasarkan nama kategori yang dipilih
function id_kategori(string $nama): int
{
    $id = q('SELECT id_kategori FROM kategori_usulan WHERE nama_kategori=?', [$nama])->fetchColumn();
    if ($id === false) fail('Kategori tidak dikenal.');
    return (int)$id;
}

/** Jalankan $isi (INSERT usulan + foto) dalam satu transaksi: foto gagal tersimpan = usulan ikut dibatalkan. */
function dalam_transaksi(callable $isi): void
{
    db()->beginTransaction();
    try {
        $isi();
        db()->commit();
    } catch (Throwable $e) {
        if (db()->inTransaction()) db()->rollBack();
        throw $e;
    }
}

// Khusus warga yang sudah login. Menerima judul, deskripsi, lokasi/RT/RW, kategori, dan foto (maksimal 3), menyimpannya dengan status awal 'menunggu', lalu mencatat notifikasi untuk warga.
function usulan_tambah(array $in): never
{
    $w = butuh_warga();
    $judul = str_in($in, 'judul', 150);
    $desk = str_in($in, 'deskripsi', 2000);
    $lok = str_in($in, 'lokasi', 150);
    $rt = substr(digits(str_in($in, 'rt', 3, false)), 0, 3);
    $rw = substr(digits(str_in($in, 'rw', 3, false)), 0, 3);
    if ($rt !== '' || $rw !== '') $lok .= ' (RT ' . ($rt ?: '-') . '/RW ' . ($rw ?: '-') . ')';
    $kat = id_kategori(str_in($in, 'kategori', 50));
    $fotos = foto_baca($in);
    $id = 0;
    dalam_transaksi(function () use (&$id, $judul, $desk, $lok, $w, $kat, $fotos): void {
        q('INSERT INTO usulan (judul_usulan,deskripsi_usulan,lokasi_detail,status_verifikasi,tanggal_usulan,nik,id_kelurahan,id_kategori,jenis_pengusul)
           VALUES (?,?,?,?,?,?,?,?,?)',
            [$judul, $desk, $lok, 'menunggu', date('Y-m-d'), $w['nik'], $w['id_kelurahan'], $kat, 'warga']);
        $id = (int)db()->lastInsertId();
        foto_simpan($id, $fotos);
    });
    catat_notif($w['nik'], $w['id_kelurahan'], $id, "Usulan “{$judul}” berhasil dikirim dan menunggu verifikasi Kelurahan {$w['kel']}.");
    kirim_snapshot(['id' => $id]);
}

// Khusus operator kelurahan. Menambahkan usulan dari instansi pemerintah yang langsung berstatus 'disetujui' agar bisa langsung di-voting warga di kelurahan tersebut.
function usulan_tambah_pemerintah(array $in): never
{
    $p = butuh_petugas_kelurahan();
    $judul = str_in($in, 'judul', 150);
    $inst = str_in($in, 'instansi', 120);
    $desk = str_in($in, 'deskripsi', 2000);
    $sumber = str_in($in, 'sumber', 60);
    $pagu = $in['pagu_rp'] ?? null;
    if (!is_int($pagu) || $pagu <= 0 || $pagu > 100000000000) fail('Pagu anggaran wajib diisi (lebih dari 0).');
    $kat = id_kategori(str_in($in, 'kategori', 50));
    $fotos = foto_baca($in);

    // Kelurahan sasaran selalu kelurahan operator sendiri (dari sesi, bukan dari kiriman browser).
    $idKel = (int)$p['id_kelurahan'];
    $namaKel = $p['kel'];

    $id = 0;
    dalam_transaksi(function () use (&$id, $judul, $desk, $namaKel, $pagu, $inst, $sumber, $idKel, $kat, $p, $fotos): void {
        q("INSERT INTO usulan (judul_usulan,deskripsi_usulan,lokasi_detail,estimasi_anggaran,status_verifikasi,tanggal_usulan,tanggal_verifikasi,
                               jenis_pengusul,instansi_pengusul,sumber_program,nik,id_kelurahan,id_kategori,id_operator)
           VALUES (?,?,?,?,?,?,?,?,?,?,NULL,?,?,?)",
            [$judul, $desk, 'Kelurahan ' . $namaKel, $pagu, 'disetujui', date('Y-m-d'), date('Y-m-d'), 'pemerintah', $inst, $sumber, $idKel, $kat, $p['id']]);
        $id = (int)db()->lastInsertId();
        foto_simpan($id, $fotos);
    });
    catat_riwayat($p['id'], $idKel, $id, "{$judul}: usulan pemerintah ({$inst}), masuk voting warga · pagu " . rupiah($pagu));
    catat_notif(null, $idKel, $id, "Usulan pembangunan “{$judul}” dari {$inst} dibuka untuk voting warga Kelurahan {$namaKel}.");
    kirim_snapshot(['id' => $id]);
}

// Khusus operator kelurahan untuk memutuskan usulan warganya (terverifikasi, revisi, atau ditolak). Jika terverifikasi, pagu anggaran wajib diisi; jika revisi/ditolak, catatan alasan wajib diisi. Setelah itu sistem otomatis mencatat riwayat keputusan dan mengirim notifikasi ke warga.
function usulan_putuskan(array $in): never
{
    $p = butuh_petugas_kelurahan();
    $id = (int)($in['id'] ?? 0);
    $st = str_in($in, 'status', 20);
    if (!in_array($st, ['terverifikasi', 'revisi', 'ditolak'], true)) fail('Status tidak valid.');
    $cat = str_in($in, 'catatan', 1000, false);
    $u = q('SELECT u.*,k.nama_kelurahan FROM usulan u JOIN kelurahan k ON k.id_kelurahan=u.id_kelurahan WHERE u.id_usulan=?', [$id])->fetch();
    if (!$u) fail('Usulan tidak ditemukan.', 404);
    if ((int)$u['id_kelurahan'] !== $p['id_kelurahan']) fail('Usulan ini bukan dari kelurahan Anda.', 403);
    if ($u['status_verifikasi'] !== 'menunggu') fail('Usulan ini sudah diputuskan.', 409);

    $pagu = null;
    if ($st === 'terverifikasi') {
        $pagu = $in['pagu_rp'] ?? null;
        if (!is_int($pagu) || $pagu <= 0 || $pagu > 100000000000) fail('Pagu hasil verifikasi wajib diisi (lebih dari 0).');
        if ($u['estimasi_anggaran'] !== null && (float)$u['estimasi_anggaran'] > 0 && (int)round((float)$u['estimasi_anggaran']) !== $pagu && $cat === '')
            fail('Pagu berubah dari estimasi warga, isi catatan alasan.');
    } elseif ($cat === '') {
        fail('Catatan alasan wajib diisi.');
    }
    $n = q("UPDATE usulan SET status_verifikasi=?, estimasi_anggaran=COALESCE(?,estimasi_anggaran), catatan_verifikasi=?, tanggal_verifikasi=?, id_operator=?
            WHERE id_usulan=? AND status_verifikasi='menunggu'",
        [ST_KE_DB[$st], $pagu, $cat === '' ? null : $cat, date('Y-m-d'), $p['id'], $id])->rowCount();
    if ($n !== 1) fail('Usulan ini sudah diputuskan.', 409);

    $label = ['terverifikasi' => 'Terverifikasi', 'revisi' => 'Perlu revisi', 'ditolak' => 'Ditolak'][$st];
    catat_riwayat($p['id'], $p['id_kelurahan'], $id, "{$u['judul_usulan']}: {$label}" . ($pagu ? ' · pagu ' . rupiah($pagu) : ''));
    $frasa = ['terverifikasi' => 'telah diverifikasi dan masuk tahap voting', 'revisi' => 'perlu direvisi', 'ditolak' => 'ditolak'][$st];
    catat_notif($u['nik'], (int)$u['id_kelurahan'], $id, "Usulan “{$u['judul_usulan']}” {$frasa}" . ($cat !== '' ? ': ' . $cat : '.'));
    kirim_snapshot();
}

switch (tentukan_aksi('POST', ['tambah', 'tambah_pemerintah', 'putuskan'])) {
    case 'tambah': usulan_tambah(read_json());
    case 'tambah_pemerintah': usulan_tambah_pemerintah(read_json());
    case 'putuskan': usulan_putuskan(read_json());
}
