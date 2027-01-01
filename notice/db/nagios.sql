-- Akun khusus monitoring Nagios (hak akses minimal)
CREATE USER IF NOT EXISTS 'nagios'@'%' IDENTIFIED BY 'nagios_monitor';
GRANT SELECT ON db_emusrenbang.kategori_usulan TO 'nagios'@'%';
