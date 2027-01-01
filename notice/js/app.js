/* ============================================================
   NOTICE · js/app.js
   Titik masuk
   fungsi app.js : menyalakan seluruh aplikasi di browser dan harus dimuat paling akhir
   ============================================================ */

// memantau setiap perubahan layar
new MutationObserver(() => {
  cu(); // animasi angka
  fixA(); // aksesibilitas
  lg(); // logo atau ikon
}).observe(document.documentElement, { childList: true, subtree: true });

// kalau bukan mode demo, data contohnya dikosongkan dulu lalu mengambil data asli dari server/database.
if (!S.demo) R.reset(); // jangan tampilkan data contoh sebelum data server tiba
render(); // menggambar tampilan layar pertama kali
sync();
if (!S.demo) R.boot(); // ambil data dari database
setInterval(R.poll, 10000); // sambungkan warga dan operator: cek perubahan tiap 10 detik (hanya saat sudah masuk)
document.addEventListener('visibilitychange', () => !document.hidden && R.poll());
