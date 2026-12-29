/* ============================================================
   NOTICE · js/tema.js
   Mode terang / gelap
   Deteksi tema, tombol ganti tema, pergantian logo sesuai tema.
   ============================================================ */

const MQ = matchMedia('(prefers-color-scheme:dark)');
const isDark = () => {
  const t = document.documentElement.dataset.theme;
  return t ? t == 'dark' : MQ.matches;
};
function lg() {
  const t = isDark() ? 'd' : 'l';
  document.querySelectorAll('img.lg-d').forEach((i) => {
    if (i.dataset.t !== t) {
      i.dataset.t = t;
      i.src = t == 'd' ? LOGO_L : LOGO;
    }
  });
}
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
function setTheme() {
  const d = !isDark();
  document.documentElement.dataset.theme = d ? 'dark' : 'light';
  try {
    localStorage.setItem('nt-theme', d ? 'dark' : 'light');
  } catch (e) {}
  sync();
}
MQ.addEventListener && MQ.addEventListener('change', sync);
