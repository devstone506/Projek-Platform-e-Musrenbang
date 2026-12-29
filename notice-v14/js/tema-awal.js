/* NOTICE · js/tema-awal.js
   Dimuat sinkron di <head>, SEBELUM CSS, agar tema pilihan pengguna terpasang
   sebelum halaman digambar (mencegah kilatan terang saat memakai mode gelap). */
try {
  var t = localStorage.getItem('nt-theme');
  if (t == 'dark' || t == 'light') document.documentElement.dataset.theme = t;
} catch (e) {}
