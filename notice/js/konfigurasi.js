/* ============================================================
   NOTICE · js/konfigurasi.js
   Konfigurasi & konstanta
   Daftar referensi (kelurahan, kategori), batas anggaran, label status, peran, akun petugas demo, path logo.
   ============================================================ */

const K = ['Pandeyan', 'Sorosutan', 'Giwangan', 'Warungboto', 'Mujamuju', 'Semaki', 'Tahunan'];
const KT = ['Infrastruktur', 'Ekonomi', 'Sosial'];
const LOGO = 'assets/logo.png';
const LOGO_L = 'assets/logo-light.png';
const PLAFON = 1500;

// Warna dan ikon untuk setiap status usulan serta nama peran
const ST = {
  menunggu: ['Menunggu Verifikasi', 'warnbg', 'warn', 'clock'],
  terverifikasi: ['Terverifikasi', 'okbg', 'ok', 'circle-check'],
  revisi: ['Perlu Revisi', 'brandbg', 'brand', 'pencil'],
  ditolak: ['Ditolak', 'badbg', 'bad', 'circle-x'],
};
const RL = [
  ['warga', 'smartphone', 'Portal Warga', 'Warga'],
  ['op', 'shield-check', 'Operator Kelurahan', 'Operator'],
  ['bp', 'layout-dashboard', 'Dashboard Kecamatan', 'Admin'],
];
const RS = { warga: 'Warga', op: 'Operator', bp: 'Dashboard' };
// Akun di bawah HANYA dipakai Mode demo. Mode server memakai tabel operator di database.
// Skema username: operator@<kelurahan> (satu per kelurahan, hanya panel kelurahannya) dan admin@kecamatan (hanya dasbor rekap).
const SANDI_DEMO = 'musrenbang123';
const slugKel = (k) => k.toLowerCase().replace(/[^a-z0-9]/g, ''); // Mengubah nama kelurahan jadi huruf kecil tanpa spasi

// Khusus saat Mode demo aktif
const akunDemo = (u) => {
  if (u == 'admin@kecamatan') return { role: 'bp' };
  const m = /^operator@([a-z0-9]+)$/.exec(u);
  const kel = m && K.find((k) => slugKel(k) == m[1]);
  return kel ? { role: 'op', kel } : null;
};
