/* ============================================================
   NOTICE · js/tema.js
   Mode terang / gelap
   Deteksi tema, tombol ganti tema, pergantian logo sesuai tema.
   ============================================================ */

const MQ = matchMedia('(prefers-color-scheme:dark)');

// Mengecek apakah saat ini layar sedang memakai mode gelap
const isDark = () => {
  const t = document.documentElement.dataset.theme;
  return t ? t == 'dark' : MQ.matches;
};

// Otomatis mengganti gambar logo agar warnanya tetap kontras dan jelas dibaca
function lg() {
  const t = isDark() ? 'd' : 'l';
  document.querySelectorAll('img.lg-d').forEach((i) => {
    if (i.dataset.t !== t) {
      i.dataset.t = t;
      i.src = t == 'd' ? LOGO_L : LOGO;
    }
  });
}

// Menyamakan tulisan/ikon tombol ganti tema lalu memanggil lg()
function sync() {
  const d = isDark(),
    b = $('#tg');
  if (b) {
    b.classList.toggle('is-dark', d);
    b.querySelector('span').textContent = d ? 'Mode terang' : 'Mode gelap';
    b.setAttribute('aria-label', d ? 'Ganti ke mode terang' : 'Ganti ke mode gelap');
  }
  lg();
}

// Mengubah tema saat tombol diklik, lalu menyimpan pilihannya di memori browser agar saat halaman di-refresh pilihannya tidak hilang.
function setTheme() {
  const d = !isDark();
  document.documentElement.dataset.theme = d ? 'dark' : 'light';
  try {
    localStorage.setItem('nt-theme', d ? 'dark' : 'light');
  } catch (e) {}
  sync();
}
MQ.addEventListener && MQ.addEventListener('change', sync);
