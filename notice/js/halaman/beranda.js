/* ============================================================
   NOTICE · js/halaman/beranda.js
   Halaman awal
   Banner utama, form masuk, dan tampilan publik (usulan, peringkat, dukungan per kelurahan) tanpa login.
   ============================================================ */

// Mengarahkan pengunjung ke tab tertentu lalu menggulir layar ke atas
function pub(t) {
  S.tab = t;
  render();
  scrollTo(0, 0);
}

// Membuka jendela pop-up berisi 10 usulan teratas yang diurutkan otomatis dari jumlah dukungan (voting) terbanyak.
function pubRank() {
  modal(
    `<p class="text-sm text-mute mb-3">Diurutkan otomatis berdasarkan jumlah dukungan warga.</p><div class="space-y-2">${rank()
      .slice(0, 10)
      .map(
        (p, i) =>
          `<div class="flex items-center gap-3 rounded-lg border border-line p-3"><span class="w-7 h-7 rounded-full bg-btn text-onb grid place-items-center text-sm font-semibold shrink-0">${i + 1}</span><div class="flex-1 min-w-0"><div class="font-medium text-sm">${p.t}</div><div class="text-xs text-mute">Kel. ${p.kel} · ${p.kat}</div></div><b class="shrink-0">${p.v}</b></div>`
      )
      .join('')}</div>`,
    'Peringkat Prioritas Usulan'
  );
}

// Membuka jendela pop-up berisi grafik batang perbandingan jumlah dukungan antar kelurahan.
function pubKel() {
  const per = K.map((k) => {
      const x = P.filter((p) => p.kel == k);
      return { k, u: x.length, s: x.reduce((a, p) => a + p.v, 0) };
    }).sort((a, b) => b.s - a.s),
    m = per[0].s;
  modal(
    `<div class="space-y-3">${per.map((r) => `<div><div class="flex justify-between gap-2 text-sm"><b>${r.k}</b><span class="text-mute">${r.u} usulan · ${r.s} dukungan</span></div><div class="h-1.5 rounded bg-soft mt-1"><div class="h-full rounded bg-btn" style="width:${(r.s / m) * 100}%"></div></div></div>`).join('')}</div>`,
    'Perolehan Dukungan per Kelurahan'
  );
}

// Menampilkan spanduk utama tentang aplikasi NOTICE plus tombol pintas untuk melihat usulan, peringkat prioritas, dan dukungan per kelurahan tanpa harus login, serta kotak form masuk di bawahnya.
function landing(m) {
  const op = m == 'op';
  return `<div class="nt-hero relative overflow-hidden rounded-2xl text-white p-5 sm:p-8 lg:p-10"><div class="relative">
<div class="flex items-center gap-3"><img src="${LOGO_L}" alt="NOTICE" class="nt-logo h-8 sm:h-11 w-auto max-w-full"></div>
<p class="mt-4 text-base sm:text-lg max-w-xl opacity-90">NOTICE adalah sistem informasi musyawarah perencanaan pembangunan (e-Musrenbang): ajukan usulan, dukung prioritas warga, hingga menjadi bahan Rencana Kerja Pemerintah Daerah (RKPD).</p>
<div class="mt-5 inline-flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 px-4 py-3 max-w-full">${ic('calendar', 'w-6 h-6 shrink-0')}<div class="leading-tight min-w-0"><div class="font-semibold">Musrenbang Kecamatan Umbul Harjo</div><div class="text-sm opacity-80">${K.length} kelurahan · ±68.000 jiwa · Kota Yogyakarta</div></div></div>
<div class="mt-6 text-xs sm:text-sm font-semibold tracking-widest opacity-90">LAYANAN UNTUK WARGA, TANPA LOGIN</div>
<div class="mt-3 grid gap-3 sm:grid-cols-3">${[
    ['list-checks', 'Lihat Usulan Warga', 'pub(2)'],
    ['trophy', 'Peringkat Prioritas', 'pubRank()'],
    ['map-pin', 'Dukungan per Kelurahan', 'pubKel()'],
  ]
    .map(
      (t) =>
        `<button onclick="${t[2]}" class="flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 px-4 py-3.5 text-left hover:bg-white/20"><span class="w-11 h-11 rounded-xl bg-white text-btn grid place-items-center shrink-0">${ic(t[0], 'w-5 h-5')}</span><span class="flex-1 font-semibold">${t[1]}</span>${ic('arrow-right', 'w-5 h-5 opacity-80')}</button>`
    )
    .join('')}</div></div></div>
<div class="max-w-md mx-auto mt-8 pb-6"><h2 class="text-3xl font-bold">Masuk</h2><p class="text-sm text-mute mt-1 mb-4">${op ? 'Khusus operator kelurahan dan admin Kecamatan.' : 'Khusus warga Kecamatan Umbul Harjo untuk mengajukan usulan dan memberi dukungan.'}</p><div class="card p-5 sm:p-6">${lf(m)}</div></div>`;
}
