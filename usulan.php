<?php
    declare(strict_types=1);

    require_once __DIR__ . '/db.php';
    require_once __DIR__ . '/csrf.php';
    require_once __DIR__ . '/crud_usulan.php';
    require_once __DIR__ . '/otp_lib.php';
    require_once __DIR__ . '/layout.php';

    $kelurahan = $pdo->query("SELECT id_kelurahan, nama_kelurahan FROM kelurahan ORDER BY nama_kelurahan")->fetchAll(PDO::FETCH_KEY_PAIR);
    $kategori = $pdo->query("SELECT id_kategori, nama_kategori FROM kategori_usulan ORDER BY nama_kategori")->fetchAll(PDO::FETCH_KEY_PAIR);
    $nilai = ["nik" => "", "id_kelurahan" => "", "id_kategori" => "", "lokasi_detail" => "", "deskripsi_usulan" => ""];
    $error = [];

    if ($_SERVER["REQUEST_METHOD"] === "POST") {
        if (!csrf_valid($_POST["csrf"] ?? null)) {
            http_response_code(403);
            exit("Token CSRF tidak valid");
        }

        foreach ($nilai as $k => $_) {
            $nilai[$k] = trim((string) ($_POST[$k] ?? ""));
            if ($nilai[$k] === "") $error[$k] = "Wajib diisi.";
        }
        
        if (!isset($error["nik"]) && !warga_terverifikasi($pdo, $nilai["nik"])) $error["nik"] = "NIK tidak terdaftar atau belum terverifikasi.";
        if (!isset($kelurahan[$nilai["id_kelurahan"]])) $error["id_kelurahan"] = "Pilih kelurahan.";
        if (!isset($kategori[$nilai["id_kategori"]])) $error["id_kategori"] = "Pilih kategori.";
        if (strlen($nilai["lokasi_detail"]) > 200) $error["lokasi_detail"] = "Maksimal 200 karakter.";

        if (!$error) {
            mulai_otp($pdo, "usul", $nilai, $env);
        }
    }

    halaman_atas("Kirim usulan");
?>


<!DOCTYPE html>
<html>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device_width, initial_scale=1">
        <title>pengajuan usulan rencana pembangunan</title>
        <link rel="stylesheet" href="usulan_style.css">
    </head>

    <body>
        <form action="" method="post">
            <h2>pengajuan usulan rencana pembangunan</h2>
            <p>Pastikan NIK sudah terdaftar</p>
            <input type="hidden" name="csrf" value="<?= e(csrf_token()) ?>">

            <!-- nik -->
            <div class=input_field>
                <label for="nik">NIK pengusul (16 digit)</label>
                <input
                    type="text"
                    id="nik"
                    name="nik"
                    inputmode="numeric"
                    maxlength="16"
                    placeholder="Contoh : 3471119379450001"
                    value="<?= e($nilai["nik"]) ?>"
                    required
                >
                <?php if (!empty($error["nik"])): ?>
                    <div class="salah"><?= e($error["nik"]) ?></div>
                <?php endif; ?>
            </div>

            <!-- kelurahan -->
            <div class=input_field>
                <div class="input_field">
                <label for="id_kelurahan">kelurahan</label>
                <select id="id_kelurahan" name="id_kelurahan" required>
                    <option value="">— Pilih Kelurahan —</option>
                    <?php foreach ($kelurahan as $id => $teks): ?>
                        <option
                            value="<?= (int) $id ?>"
                            <?= $nilai["id_kelurahan"] === (string) $id ? "selected" : "" ?>
                        >
                            <?= e($teks) ?>
                        </option>
                    <?php endforeach; ?>
                </select>
                <?php if (!empty($error["id_kelurahan"])): ?>
                    <div class="salah"><?= e($error["id_kelurahan"]) ?></div>
                <?php endif; ?>
            </div>

            <!-- kategori -->
            <div class=input_field>
                <div class="input_field">
                <label for="id_kategori">kategori usulan</label>
                <select id="id_kategori" name="id_kategori" required>
                    <option value="">— Pilih Kategori Usulan —</option>
                    <?php foreach ($kategori as $id => $teks): ?>
                        <option
                            value="<?= (int) $id ?>"
                            <?= $nilai["id_kategori"] === (string) $id ? "selected" : "" ?>
                        >
                            <?= e($teks) ?>
                        </option>
                    <?php endforeach; ?>
                </select>
                <?php if (!empty($error["id_kategori"])): ?>
                    <div class="salah"><?= e($error["id_kategori"]) ?></div>
                <?php endif; ?>
            </div>

            <!-- lokasi -->
            <div class=input_field>
                <div class="input_field">
                <label for="lokasi_detail">lokasi detail</label>
                <input
                    type="text"
                    id="lokasi_detail"
                    name="lokasi_detail"
                    maxlength="200"
                    placeholder="Jl. Kaliurang km. 7 RT 008 / RW 004"
                    value="<?= e($nilai["lokasi_detail"]) ?>"
                    required
                >
                <?php if (!empty($error["lokasi_detail"])): ?>
                    <div class="salah"><?= e($error["lokasi_detail"]) ?></div>
                <?php endif; ?>
            </div>

            <!-- deskripsi -->
            <div class=input_field>
                <div class="input_field">
                <label for="deskripsi_usulan">deskripsi usulan</label>
                <textarea
                    id="deskripsi_usulan"
                    name="deskripsi_usulan"
                    rows="5"
                    placeholder="Jelaskan kebutuhan pembangunan secara jelas"
                    required
                ><?= e($nilai["deskripsi_usulan"]) ?></textarea>
                <?php if (!empty($error["deskripsi_usulan"])): ?>
                    <div class="salah"><?= e($error["deskripsi_usulan"]) ?></div>
                <?php endif; ?>
            </div>

            <button type="submit">kirim usulan</button>
            <button>cancel</button>
        </form>
    </body>
</html>