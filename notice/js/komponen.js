/* ============================================================
   NOTICE · js/komponen.js
   Komponen UI bersama
   Badge status, kartu statistik, toast, modal, input Rupiah, dropdown, bubble notifikasi.
   ============================================================ */

// Membuat lencana (badge) status berwarna lengkap dengan ikon
const bd = (s) => {
  const [a, b, c, d] = ST[s];
  return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap bg-${b} text-${c}">${ic(d, 'w-3.5 h-3.5')}${a}</span>`;
};

// Membuat gelembung pesan notifikasi
const nb = (n) =>
  `<div class="flex gap-2 mb-2"><div class="w-8 h-8 rounded-full bg-okbg text-ok grid place-items-center shrink-0">${ic(n.ch == 'Email' ? 'mail' : 'message-circle', 'w-4 h-4')}</div><div class="bg-soft rounded-2xl rounded-tl-sm p-3 text-sm"><div class="text-xs text-mute mb-0.5">${n.ch} · ${n.t}</div>${n.m}</div></div>`;

// Membuat kartu statistik
const stat = (l, v, i, c, s = '') =>
  `<div class="card p-4 flex gap-3 items-center"><div class="w-10 h-10 rounded-lg bg-${c}bg text-${c} grid place-items-center shrink-0">${ic(i, 'w-5 h-5')}</div><div><div class="text-sm text-mute">${l}</div><div class="text-2xl font-semibold" data-cu>${v}</div>${s ? `<div class="text-xs text-mute">${s}</div>` : ''}</div></div>`;
const pulse = '<span class="h-2 w-2 rounded-full bg-ok"></span>';
let TT;

// Menampilkan pesan singkat yang muncul sebentar di layar lalu hilang otomatis
function toast(m) {
  const t = $('#toast');
  t.innerHTML = ic('circle-check') + `<span>${m}</span>`;
  t.style.display = 'flex';
  icons();
  clearTimeout(TT);
  TT = setTimeout(() => (t.style.display = 'none'), 3400);
}

// Cetakan kotak input dengan ikon di sebelah kiri dan menu pilihan (dropdown)
const fld = (i, inner) =>
  `<div class="relative">${ic(i, 'w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-mute pointer-events-none')}${inner}</div>`;

// Membuka dan menutup jendela pop-up
function modal(h, t) {
  $('#modal').innerHTML =
    `<div class="fixed inset-0 z-[70] bg-black/50 flex items-end sm:items-center justify-center p-3" onclick="if(event.target==this)cm()"><div role="dialog" aria-modal="true" aria-labelledby="mt" class="bg-card rounded-xl w-full max-w-3xl max-h-[92vh] overflow-y-auto p-5"><div class="flex justify-between items-center mb-3"><h2 id="mt" class="text-lg font-bold">${t}</h2><button onclick="cm()" aria-label="Tutup" class="p-2">${ic('x', 'w-6 h-6')}</button></div>${h}</div></div>`;
  icons();
  const cb = $('#modal [aria-label="Tutup"]');
  cb && cb.focus();
}
const cm = () => ($('#modal').innerHTML = '');

// Menampilkan teks error merah di bawah form
const err = (m) => {
  const e = $('#er');
  if (e) e.textContent = m;
};

// membuka pop-up informasi (seperti Kebijakan Privasi).
const info = (k) => modal(INFO[k][1], INFO[k][0]);
addEventListener('keydown', (e) => {
  if (e.key == 'Escape' && $('#modal').innerHTML) cm();
});

// Cetakan kotak input dengan ikon di sebelah kiri dan menu pilihan (dropdown)
const sel = (o, v, fn, pre = '') =>
  `<select class="inp !min-h-[48px] !px-3 text-sm" onchange="${fn}">${o.map((x) => `<option value="${x}" ${x == v ? 'selected' : ''}>${x == 'Semua' ? 'Semua kategori' : pre + x}</option>`).join('')}</select>`;

// Paket khusus uang Rupiah yang otomatis menambahkan titik ribuan saat mengetik
const fi = (e) => {
  e.value = e.value.replace(/\D/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

// mengubah teks kembali ke angka jutaan
const rin = (s) => +($(s).value.replace(/\D/g, '') || 0) / 1e6;

// membuat kotak input berawalan "Rp"
const rpi = (id, v = '', ph = '') =>
  `<div class="relative"><span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-mute font-medium pointer-events-none">Rp</span><input id="${id}" class="inp !pl-11" inputmode="numeric" autocomplete="off" placeholder="${ph}" value="${v}" oninput="fi(this)"></div>`;
