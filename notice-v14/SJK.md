# Tugas SJK: Web Server, Database Server, Nagios

| No | Layanan | Kontainer | Buka |
|----|---------|-----------|------|
| 1 | Web server (Apache + PHP) | emusrenbang_web | http://localhost:8080 |
| 2 | Database server (MariaDB 11) | emusrenbang_db | hanya di jaringan DevStone |
| 3 | Nagios | emusrenbang_nagios | http://localhost:8081 (nagiosadmin / nagios) |

## Menjalankan (Docker Desktop harus menyala)
    docker network create DevStone                 # abaikan jika "already exists"
    docker rm -f emusrenbang_web emusrenbang_db    # hanya jika kontainer lama masih ada
    docker compose up -d --build
    docker compose ps

## Bukti untuk laporan
    docker exec emusrenbang_db mariadb -uroot -pRoot_Sjk_2026 -e "SELECT VERSION(); SHOW TABLES FROM db_emusrenbang;"
- http://localhost:8080/api/data.php menampilkan `{"ok":true,...`
- Nagios > Services: 3 layanan OK (tunggu 1-2 menit)

## Demo gangguan
    docker stop emusrenbang_db     # Nagios: MariaDB dan API menjadi CRITICAL
    docker start emusrenbang_db    # kembali OK

Sandi di atas hanya untuk demo lokal. `.env.laragon` adalah salinan .env lama.
Data awal (db/init.sql) hanya diimpor saat volume database masih kosong.
