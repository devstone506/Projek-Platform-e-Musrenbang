/* ============================================================
   NOTICE · js/state.js
   State aplikasi
   fungsi state.js : menyimpan semua kondisi aplikasi saat ini
   Objek S: satu-satunya state UI (peran aktif, tab, status login, filter, OTP, mode demo).
   ============================================================ */

const S = {
  r: 'warga',
  tab: 1,
  kel: 'Giwangan',
  kat: 'Semua',
  auth: false,
  ao: false,
  ab: false,
  sb: '',
  ex: '',
  dr: false,
  f: '',
  pend: null,
  un: '',
  rem: false,
  otp: false,
  sent: 0,
  sec: 0,
  ch: 'WhatsApp',
  nik: '',
  hp: '',
  fo: { f: [], sibuk: 0 }, // foto usulan yang sedang disiapkan di form (js/foto.js)
  q: '',
  kf: 'Semua',
  kelWarga: 'Giwangan', // kelurahan warga yang sedang masuk: tujuan usulan barunya (S.kel hanya filter tampilan)
  kelOp: 'Giwangan', // kelurahan petugas yang sedang masuk (mode server: dari database)
  who: '', // nama pengguna yang sedang masuk (mode server)
  peran: '', // peran petugas: operator / admin (mode server)
  roles: [], // dasbor yang boleh dibuka: 'op' (operator) atau 'bp' (admin Kecamatan), satu saja (mode server dan demo)
};
S.demo = false;
