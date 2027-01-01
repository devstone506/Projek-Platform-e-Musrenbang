/* ============================================================
   NOTICE · js/fungsi.js
   Fungsi bantu umum
   DOM, ikon, escape HTML, format rupiah/waktu, count-up angka, perbaikan label aksesibilitas.
   ============================================================ */

const $ = (s) => document.querySelector(s);
const ic = (n, c = 'w-5 h-5') => `<i data-lucide="${n}" class="${c}"></i>`;
const icons = () => window.lucide && lucide.createIcons();

// Mengamankan teks (mengubah <, >, &, ") agar jika ada orang mengetik kode HTML/skrip jahat, tidak bisa dijalankan di layar browser (mencegah XSS).
const esc = (s) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Mengambil 2 huruf inisial nama untuk foto profil/avatar
const ini = (n, d) =>
  n
    ? n
        .split(/\s+/)
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : d; // inisial nama untuk avatar

// Mengubah angka menjadi format Rupiah
const rp = (n) => (n > 0 ? 'Rp ' + Math.round(n * 1e6).toLocaleString('id-ID') : 'Belum dinilai');

// mengubah detik menjadi format menit:detik
const fmt = (s) =>
  String(Math.floor(Math.max(s, 0) / 60)).padStart(2, '0') +
  ':' +
  String(Math.max(s, 0) % 60).padStart(2, '0');
const burst = () => {};
const cheer = () => {};

// Membuat efek animasi angka menghitung naik (count-up) saat halaman dimuat
const cu = () =>
  document.querySelectorAll('[data-cu]:not([data-d])').forEach((e) => {
    e.dataset.d = 1;
    const t = e.textContent.trim();
    if (
      !/^\d{1,3}(\.\d{3})*$|^\d+$/.test(t) ||
      matchMedia('(prefers-reduced-motion:reduce)').matches
    )
      return;
    const n = +t.replace(/\./g, '');
    if (!(n > 0)) return;
    const t0 = performance.now(),
      f = (now) => {
        const k = Math.min(1, (now - t0) / 800);
        e.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))).toLocaleString('id-ID');
        if (k < 1) requestAnimationFrame(f);
      };
    requestAnimationFrame(f);
  });
let FX = 0;

// Membantu aksesibilitas agar setiap kotak isian (input/select/textarea) otomatis terhubung dengan labelnya dan mudah dibaca oleh pembaca layar (screen reader).
function fixA() {
  document.querySelectorAll('label.lbl:not([for])').forEach((l) => {
    let s = l.nextElementSibling,
      t = null;
    while (s && s.tagName != 'LABEL' && !t) {
      t = /^(INPUT|SELECT|TEXTAREA)$/.test(s.tagName)
        ? s
        : s.querySelector('input,select,textarea');
      s = s.nextElementSibling;
    }
    if (t) {
      t.id = t.id || 'fx' + ++FX;
      l.htmlFor = t.id;
    }
  });
  document
    .querySelectorAll('.od')
    .forEach((e, i) => e.setAttribute('aria-label', 'Digit OTP ke-' + (i + 1)));
  document.querySelectorAll('#app input,#app select,#app textarea,#modal select').forEach((e) => {
    if (
      e.type == 'checkbox' ||
      e.type == 'file' ||
      e.getAttribute('aria-label') ||
      (e.labels && e.labels.length)
    )
      return;
    e.setAttribute(
      'aria-label',
      e.placeholder ||
        (e.tagName == 'SELECT'
          ? [...e.options].some((o) => /^Semua/.test(o.text))
            ? 'Filter kategori'
            : 'Pilih kelurahan'
          : 'Isian')
    );
  });
}

// Menampilkan jam saat ini dengan format titik
const hm = () =>
  new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.');
