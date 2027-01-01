/* ============================================================
   NOTICE · js/halaman/bappeda.js
   Dashboard Kecamatan / Bappeda
   Rekapitulasi, peringkat prioritas, ekspor CSV RKPD, dan Berita Acara.
   ============================================================ */

let DL = null;
window.claude &&
  claude.use &&
  claude
    .use('downloads')
    .then((d) => (DL = d))
    .catch(() => {});

// Menampilkan 4 kartu statistik utama kecamatan
function bp() {
  const V = rank(),
    kA = new Set(P.map((p) => p.kel)).size,
    tv = P.reduce((a, p) => a + p.v, 0),
    T = V.slice(0, 10),
    pc = (a, b) => Math.round((a / b) * 1000) / 10,
    f1 = (n) => n.toLocaleString('id-ID', { maximumFractionDigits: 1 }),
    per = K.map((k) => {
      const x = P.filter((p) => p.kel == k),
        vv = x.filter((p) => p.st == 'terverifikasi').sort((a, b) => b.v - a.v),
        o = x.filter((p) => p.st != 'terverifikasi'),
        s = vv.reduce((a, p) => a + p.v, 0);
      return { k, u: x.length, s, vv, o };
    }).sort((a, b) => b.s - a.s),
    mu = Math.max(...P.map((p) => p.v), 1),
    tg = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
    kp = (i, l, v, sub, w, tag = '') =>
      `<div class="card p-4"><div class="flex items-center gap-2 text-xs text-mute"><span class="w-7 h-7 rounded-full bg-brandbg text-brand grid place-items-center shrink-0">${ic(i, 'w-4 h-4')}</span>${l}</div><div class="text-3xl font-semibold mt-2" data-cu>${v}</div><div class="h-1.5 rounded bg-soft mt-3"><div class="h-full rounded bg-btn" style="width:${Math.min(w, 100)}%"></div></div><div class="flex items-center justify-between gap-2 mt-2 text-xs text-mute"><span>${sub}</span>${tag}</div></div>`;
  return `<div id="r1" class="scroll-mt-20"><h1 class="text-xl font-semibold flex items-center gap-2">${ic('layout-dashboard', 'w-5 h-5 text-brand')}Rekapitulasi Usulan Kecamatan Umbul Harjo</h1><p class="text-xs text-mute mt-1">Kecamatan Umbul Harjo dan Bappeda Kota Yogyakarta. Hanya usulan yang lolos verifikasi kelurahan masuk peringkat prioritas.</p>
<div class="flex flex-wrap items-center gap-2 mt-3"><span class="inline-flex items-center gap-2 px-3 min-h-[40px] rounded-lg border border-line bg-card text-sm">${pulse}Live Hitung</span><button class="btn b-p !w-auto !min-h-[40px] !text-sm" onclick="csv()">${ic('download', 'w-4 h-4')}Ekspor Data Format RKPD (.CSV)</button><button class="btn b-o !w-auto !min-h-[40px] !text-sm" onclick="ba()">${ic('printer', 'w-4 h-4')}Cetak Berita Acara</button></div>
<div class="mt-4 rounded-lg border border-line bg-okbg p-4"><div class="text-xs text-mute">Rekapitulasi per ${tg} · BA 07/BA/MUSRENBANG-UH/2026</div><div class="font-semibold text-ok mt-0.5">${V[0] ? `Prioritas utama: 1. ${V[0].t} (Kel. ${V[0].kel}, ${V[0].v} dukungan)` : 'Belum ada usulan yang lolos verifikasi.'}</div></div>
<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4">${kp('users', 'Total Warga Terverifikasi', WARGA.toLocaleString('id-ID'), f1(WARGA / 680) + '% dari ±68.000 jiwa', WARGA / 680)}${kp('inbox', `Total Usulan Masuk (${K.length} Kelurahan)`, P.length, `${kA} dari ${K.length} kelurahan`, pc(kA, K.length), kA == K.length ? '<span class="px-2 py-0.5 rounded bg-okbg text-ok font-medium">Lengkap</span>' : '<span class="px-2 py-0.5 rounded bg-warnbg text-warn font-medium">Belum lengkap</span>')}${kp('circle-check', 'Usulan Lolos Verifikasi', V.length, f1(pc(V.length, P.length)) + '% dari usulan masuk', pc(V.length, P.length))}${kp('vote', 'Total Dukungan Warga', tv.toLocaleString('id-ID'), 'dukungan; 1 warga bisa mendukung banyak usulan', 100)}</div></div>
<div id="r2" class="card p-4 mt-4 scroll-mt-20"><div class="flex flex-wrap items-start justify-between gap-2 mb-3"><div class="max-w-xl"><h2 class="font-semibold text-sm">Perolehan dukungan per kelurahan</h2><p class="text-xs text-mute">Hanya usulan lolos verifikasi yang dihitung. 1 NIK = 1 dukungan per usulan, jadi total kelurahan adalah jumlah dukungan semua usulannya. Klik kelurahan untuk menutup atau membuka rincian.</p></div><span class="text-xs text-mute"><span class="inline-block w-2.5 h-2.5 rounded-sm bg-btn"></span> total kelurahan &nbsp;<span class="inline-block w-2.5 h-2.5 rounded-sm bg-ok"></span> dukungan per usulan</span></div>${per
    .map(
      (r, i) =>
        `<details open class="mb-4"><summary class="cursor-pointer rounded-md"><div class="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-sm"><span class="w-6 h-6 rounded-full bg-btn text-onb grid place-items-center text-xs font-semibold shrink-0">${i + 1}</span><b class="font-semibold">${r.k.toUpperCase()}</b>${i ? '' : '<span class="text-xs px-1.5 py-0.5 rounded bg-okbg text-ok">terbanyak</span>'}<span class="text-xs text-mute">${r.u} usulan · ${r.vv.length} terverifikasi</span><b class="ml-auto font-semibold">${r.s}</b><span class="w-10 text-right text-xs text-mute">${Math.round((r.s / (tv || 1)) * 100)}%</span>${ic('chevron-down', 'chev w-4 h-4 text-mute shrink-0')}</div><div class="h-1.5 rounded bg-soft mt-1.5"><div class="h-full rounded bg-btn" style="width:${(r.s / (per[0].s || 1)) * 100}%"></div></div></summary>${r.vv.length ? `<ol class="mt-3 ml-8 mr-[26px] space-y-3 text-sm">${r.vv.map((p, j) => `<li><div class="flex items-baseline gap-2"><span class="w-5 shrink-0 text-xs text-mute">${j + 1}.</span><span class="min-w-0 flex-1">${p.t}</span><b class="font-semibold shrink-0">${p.v}</b><span class="w-10 text-right text-xs text-mute shrink-0" title="Bagian dari total dukungan kelurahan">${Math.round((p.v / (r.s || 1)) * 100)}%</span></div><div class="ml-7 mt-1 h-1.5 rounded bg-soft"><div class="h-full rounded bg-ok" style="width:${(p.v / mu) * 100}%"></div></div><div class="ml-7 mt-0.5 text-xs text-mute">${p.kat}</div></li>`).join('')}</ol>` : `<p class="mt-2 ml-8 text-xs text-mute">Belum ada usulan terverifikasi.</p>`}${
          r.o.length
            ? `<p class="mt-2.5 ml-8 text-xs text-mute">+ ${r.o.length} usulan belum dihitung (${Object.entries(
                r.o.reduce((a, p) => ((a[p.st] = (a[p.st] || 0) + 1), a), {})
              )
                .map(
                  ([s, n]) =>
                    n +
                    ' ' +
                    ({
                      menunggu: 'menunggu verifikasi',
                      ditolak: 'ditolak',
                      revisi: 'perlu revisi',
                    }[s] || s)
                )
                .join(', ')})</p>`
            : ''
        }</details>`
    )
    .join('')}</div>
<div id="r3" class="card mt-4 overflow-x-auto scroll-mt-20"><div class="p-4 pb-2"><h2 class="font-semibold text-sm">Peringkat Skala Prioritas (otomatis)</h2><p class="text-xs text-mute">Diurutkan dari dukungan tertinggi lintas kelurahan. Coba beri dukungan di Portal Warga lalu kembali ke sini.</p></div><table class="w-full text-sm text-left"><thead class="bg-soft text-mute"><tr class="[&>th]:px-3 [&>th]:py-2.5 [&>th]:font-semibold"><th>#</th><th>Usulan</th><th>Kelurahan</th><th>Dukungan</th><th>Estimasi pagu</th></tr></thead><tbody class="divide-y divide-line">${T.map((p, i) => `<tr class="[&>td]:px-3 [&>td]:py-2.5"><td class="font-semibold">${i + 1}</td><td class="min-w-[200px]"><div class="font-medium">${p.t}</div><div class="text-xs text-mute">${p.kat}</div></td><td>${p.kel}</td><td class="min-w-[90px]"><b>${p.v}</b><div class="h-1.5 rounded bg-soft mt-1"><div class="h-full rounded bg-ok" style="width:${(p.v / (V[0].v || 1)) * 100}%"></div></div></td><td class="whitespace-nowrap">${rp(p.pagu)}</td></tr>`).join('')}</tbody><tfoot><tr class="[&>td]:px-3 [&>td]:py-2.5 font-semibold bg-soft"><td colspan="4">Total pagu ${T.length} prioritas teratas</td><td class="whitespace-nowrap">${rp(T.reduce((a, p) => a + p.pagu, 0))}</td></tr></tfoot></table></div>`;
}

// Mengubah seluruh daftar peringkat usulan prioritas menjadi file .CSV
function csv() {
  const q = (c) => '"' + String(c).replace(/"/g, '""') + '"',
    t =
      '\ufeff' +
      [
        [
          'Peringkat',
          'Kelurahan',
          'Judul Usulan',
          'Kategori',
          'Jumlah Dukungan',
          'Estimasi Pagu (Rp)',
        ],
        ...rank().map((p, i) => [i + 1, p.kel, p.t, p.kat, p.v, Math.round(p.pagu * 1e6)]),
      ]
        .map((r) => r.map(q).join(','))
        .join('\r\n');
  if (!DL) return toast('Unduhan belum tersedia di tampilan ini');
  DL.save({ filename: 'RKPD_Umbul_Harjo_Prioritas.csv', data: t })
    .then(() => toast('File CSV format RKPD tersimpan'))
    .catch((e) => {
      if (e.code != 'declined') toast('Unduhan gagal: ' + (e.message || e.code));
    });
}

// Membuka jendela pratinjau Berita Acara rekapitulasi resmi lengkap dengan tanggal, statistik ringkas, 5 usulan prioritas teratas, dan kolom tanda tangan Camat serta perwakilan Bappeda.
function ba() {
  const R = rank().slice(0, 5),
    tv = P.reduce((a, p) => a + p.v, 0),
    tg = new Date().toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  modal(
    `<div class="text-sm leading-relaxed"><div class="text-center font-bold">BERITA ACARA REKAPITULASI USULAN NOTICE<br>KECAMATAN UMBUL HARJO, KOTA YOGYAKARTA</div><p class="mt-3">Pada hari ${tg}, telah dilakukan rekapitulasi usulan partisipatif warga melalui Platform NOTICE di ${K.length} kelurahan (${K.join(', ')}) sebagai bahan penyusunan RKPD. Tercatat ${P.length} usulan masuk, ${rank().length} lolos verifikasi, dan ${tv.toLocaleString('id-ID')} dukungan. Lima usulan prioritas teratas:</p><table class="w-full my-3 border border-line"><tbody class="divide-y divide-line">${R.map((p, i) => `<tr class="[&>td]:px-2 [&>td]:py-1.5"><td>${i + 1}</td><td>${p.t} (${p.kel})</td><td>${p.v} dukungan</td><td class="whitespace-nowrap">${rp(p.pagu)}</td></tr>`).join('')}</tbody></table><div class="grid grid-cols-2 text-center mt-6 gap-4"><div>Camat Umbul Harjo<br><br><br>(................................)</div><div>Perwakilan Bappeda<br>Kota Yogyakarta<br><br>(................................)</div></div></div><p class="mt-4 text-xs text-mute noprint">Untuk menyimpan dokumen ini sebagai PDF, gunakan menu Export → PDF pada artifact.</p>`,
    'Pratinjau Berita Acara'
  );
}
