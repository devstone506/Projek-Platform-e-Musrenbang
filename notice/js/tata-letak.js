/* ============================================================
   NOTICE · js/tata-letak.js
   Kerangka halaman
   Header, sidebar, menu navigasi petugas, dan shell dashboard.
   ============================================================ */

// header kalau Mode demo aktif, muncul pilihan pindah peran (Warga / Operator / Admin) dan lencana "Mode simulasi" pada bagian header
const head0 = () =>
  `<div class="max-w-7xl mx-auto px-3 sm:px-5 py-2 sm:h-16 flex flex-wrap sm:flex-nowrap items-center gap-x-4 gap-y-2"><div class="flex items-center gap-3 min-w-0 mr-auto"><img src="${LOGO}" alt="NOTICE" class="lg-d h-6 sm:h-7 w-auto shrink-0"><span class="hidden lg:block h-7 w-px bg-line"></span><div class="hidden lg:block leading-tight min-w-0 whitespace-nowrap"><div class="text-xs text-mute">Musrenbang Kecamatan</div><div class="text-sm font-semibold truncate">Umbul Harjo, Kota Yogyakarta</div></div></div><span class="order-2 sm:order-3 inline-flex items-center gap-1.5 rounded-full bg-warnbg text-warn px-3 py-1 text-xs font-semibold whitespace-nowrap" title="Prototipe untuk pengujian. Pilihan peran di samping tidak ada di versi nyata.">${ic('flask-conical', 'w-3.5 h-3.5')}<span class="hidden xl:inline">Mode simulasi untuk pengujian</span><span class="xl:hidden">Mode simulasi</span></span><nav class="order-3 sm:order-2 w-full sm:w-auto grid grid-cols-3 sm:flex gap-1 bg-soft p-1 rounded-lg" aria-label="Pilih peran untuk simulasi">${RL.map(
    (x) => {
      const on = S.r == x[0];
      return `<button onclick="setR('${x[0]}')" title="${x[2]}" aria-label="${x[2]}"${on ? ' aria-current="page"' : ''} class="min-h-[40px] px-3 rounded-md inline-flex items-center justify-center gap-2 text-sm font-medium whitespace-nowrap ${on ? 'bg-btn text-onb' : 'text-mute hover:text-ink hover:bg-card'}">${ic(x[1], 'w-5 h-5 shrink-0')}<span class="xl:hidden">${RS[x[0]]}</span><span class="hidden xl:inline">${x[2]}</span></button>`;
    }
  ).join('')}</nav></div>`;

// header mode asli yang tampilannya lebih bersih dan hanya ada tombol Keluar jika warga sudah login.
const headReal = () => {
  const pt = S.r != 'warga';
  return `<div class="max-w-7xl mx-auto px-3 sm:px-5 h-14 sm:h-16 flex items-center gap-3"><img src="${LOGO}" alt="NOTICE" class="lg-d h-6 sm:h-7 w-auto shrink-0"><span class="h-7 w-px bg-line"></span><div class="leading-tight min-w-0"><div class="text-xs text-mute">${pt ? 'Portal Petugas' : 'Musrenbang Kecamatan'}</div><div class="text-sm font-semibold truncate">Umbul Harjo, Kota Yogyakarta</div></div>${!pt && S.auth ? `<button onclick="out()" class="ml-auto inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-line text-sm font-medium">${ic('log-out', 'w-4 h-4')}Keluar</button>` : ''}</div>`;
};

// Membuat bagian atas (header) website
const head = () => (S.demo ? head0() : headReal());

// Daftar menu navigasi samping (sidebar)
const MN = {
  op: [
    ['layout-dashboard', 'Dashboard', "go('top','Dashboard')"],
    [
      'users',
      'Usulan Warga',
      [
        ['Semua Usulan', "fl('','o1','Semua Usulan')"],
        ['Menunggu Verifikasi', "fl('menunggu','o1','Menunggu Verifikasi')"],
        ['Sudah Diputuskan', "fl('terverifikasi,revisi,ditolak','o1','Sudah Diputuskan')"],
        ['Usulan Pemerintah', 'dr(false);opForm()'],
      ],
    ],
    ['bell', 'Notifikasi Warga', "go('o2','Notifikasi Warga')"],
  ],
  bp: [
    ['layout-dashboard', 'Dashboard', "go('top','Dashboard')"],
    [
      'vote',
      'Hasil Dukungan',
      [
        ['Perolehan Dukungan', "go('r2','Perolehan Dukungan')"],
        ['Peringkat Prioritas', "go('r3','Peringkat Prioritas')"],
      ],
    ],
    [
      'file-text',
      'Dokumen RKPD',
      [
        ['Ekspor Data (.CSV)', 'csv()'],
        ['Berita Acara', 'ba()'],
      ],
    ],
  ],
};

// Berpindah ke bagian halaman tertentu dengan efek gulir halus
function go(id, l) {
  S.sb = l;
  S.dr = false;
  render();
  if (id == 'top') return scrollTo({ top: 0, behavior: 'smooth' });
  const e = document.getElementById(id);
  if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// memasang filter status usulan seperti "Menunggu Verifikasi"
function fl(f, id, l) {
  S.f = f;
  go(id, l);
}

// Membuka/menutup sub-menu di sidebar
function tgm(l) {
  S.ex = S.ex == l ? '' : l;
  const y = scrollY;
  render();
  scrollTo(0, y);
}

// membuka/menutup menu geser (drawer) khusus di layar HP
function dr(v) {
  S.dr = v;
  const y = scrollY;
  render();
  scrollTo(0, y);
}

// Cetakan untuk merangkai satu tombol menu
function mi(m) {
  const l = m[1],
    a = m[2],
    k = Array.isArray(a),
    open = S.ex == l;
  return `<div><button onclick="${k ? `tgm('${l}')` : a}" class="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-[15px] text-left ${S.sb == l && !k ? 'bg-white/15 font-semibold' : 'opacity-90'}">${ic(m[0], 'w-5 h-5')}<span class="flex-1">${l}</span>${k ? ic('chevron-down', 'w-4 h-4 ' + (open ? 'rotate-180' : '')) : ''}</button>${k && open ? `<div class="ml-6 pl-3 border-l border-white/15 my-1 space-y-0.5">${a.map((c) => `<button onclick="S.ex='${l}';${c[1]}" class="w-full text-left px-3 py-2.5 rounded-lg text-sm ${S.sb == c[0] ? 'bg-white/15 font-semibold' : 'opacity-80'}">${c[0]}</button>`).join('')}</div>` : ''}</div>`;
}

// isi lengkap menu samping termasuk profil petugas & tombol keluar
function side(r) {
  const op = r == 'op',
    u = op
      ? [ini(S.who, 'OK'), S.who || 'Operator ' + S.kelOp, 'Kelurahan ' + S.kelOp]
      : [ini(S.who, 'AK'), S.who || 'Admin Kecamatan', 'Kecamatan Umbul Harjo'];
  return `<div class="flex items-center gap-3 px-5 py-4 border-b border-white/10"><img src="${LOGO_L}" alt="NOTICE" class="nt-logo h-8 w-auto shrink-0"></div>
<div class="mx-4 mt-4 rounded-xl border border-white/10 bg-white/5 p-4"><div class="text-xs tracking-widest opacity-70">EVENT AKTIF</div><div class="font-semibold mt-1 leading-snug">Musrenbang Kecamatan Umbul Harjo</div><div class="text-sm opacity-75 mt-0.5">${op ? 'Kel. ' + S.kelOp : K.length + ' kelurahan'} · ±68.000 jiwa</div><span class="inline-block mt-3 px-2.5 py-1 rounded-md bg-yellow-300 text-yellow-950 text-xs font-semibold">${op ? '2. Verifikasi Usulan' : '3. Rekapitulasi Dukungan'}</span></div>
<nav class="mt-4 mx-4 pt-4 border-t border-white/10 space-y-1 flex-1">${MN[r]
    .map(mi)
    .join('')}</nav>
<div class="m-4 rounded-xl border border-white/10 bg-white/5 p-3"><div class="flex items-center gap-3"><span class="w-11 h-11 rounded-full bg-blue-600 ring-2 ring-white/30 grid place-items-center font-semibold shrink-0">${u[0]}</span><div class="leading-tight min-w-0"><div class="font-semibold truncate">${u[1]}</div><div class="text-sm opacity-75 truncate">${u[2]}</div></div></div><button onclick="${op ? "fl('menunggu','o1','Menunggu Verifikasi')" : 'csv()'}" class="w-full mt-3 min-h-[44px] rounded-xl bg-yellow-200 text-yellow-950 font-semibold inline-flex items-center justify-center gap-2">${ic(op ? 'clipboard-check' : 'download', 'w-5 h-5')}${op ? 'Periksa Antrean' : 'Ekspor RKPD (.CSV)'}</button><button onclick="lo('${r}')" class="w-full mt-2 min-h-[44px] rounded-xl bg-white/15 font-medium inline-flex items-center justify-center gap-2">${ic('log-out', 'w-5 h-5')}Keluar</button></div>`;
}

// kerangka utama yang membagi layar menjadi sidebar di kiri dan isi konten di kanan
function shell(r, h) {
  return `<div class="flex flex-col md:flex-row rounded-xl border border-line"><div class="md:hidden flex items-center justify-between bg-hdr text-white px-4 py-3 rounded-t-xl"><div class="flex items-center gap-2.5"><img src="${LOGO_L}" alt="NOTICE" class="h-6 w-auto"></div><button onclick="dr(true)" class="flex items-center gap-2 px-3 min-h-[40px] rounded-lg bg-white/15 text-sm font-medium" aria-label="Buka menu">${ic('menu', 'w-5 h-5')}Menu</button></div>
<aside class="hidden md:flex md:w-72 shrink-0 bg-hdr text-white flex-col md:rounded-l-xl md:sticky md:top-[65px] md:h-[calc(100dvh_-_65px)] md:self-start md:overflow-y-auto">${side(r)}</aside>
${S.dr ? `<div class="md:hidden fixed inset-0 z-[65] flex"><div class="w-72 max-w-[85%] bg-hdr text-white flex flex-col overflow-y-auto">${side(r)}</div><div class="flex-1 bg-black/40 backdrop-blur-sm" onclick="dr(false)"></div></div>` : ''}
<section class="flex-1 min-w-0 bg-soft p-4 sm:p-6 md:rounded-r-xl">${h}</section></div>`;
}
