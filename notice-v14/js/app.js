/* ============================================================
   NOTICE · js/app.js
   Titik masuk
   Observer DOM global lalu render pertama. Harus dimuat paling akhir.
   ============================================================ */

new MutationObserver(() => {
  cu();
  fixA();
  lg();
}).observe(document.documentElement, { childList: true, subtree: true });
if (!S.demo) R.reset(); // jangan tampilkan data contoh sebelum data server tiba
render();
sync();
if (!S.demo) R.boot(); // ambil data dari database
setInterval(R.poll, 10000); // sambungkan warga dan operator: cek perubahan tiap 10 detik (hanya saat sudah masuk)
document.addEventListener('visibilitychange', () => !document.hidden && R.poll());
