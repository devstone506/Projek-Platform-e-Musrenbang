/* ============================================================
   NOTICE · js/halaman/warga.js
   Portal warga
   Tiga tab: Masuk, Usulan (voting), Status; form usulan baru.
   ============================================================ */

// Membungkus tampilan dalam bingkai seperti layar HP dengan 3 menu tab di bawah
function warga() {
  if (!S.auth && S.tab == 1) return landing('warga');
  const T = [
    ['Masuk', 'key-round'],
    ['Usulan', 'vote'],
    ['Status', 'bell'],
  ];
  return `<div class="flex justify-center"><div id="ph" class="relative w-full max-w-[400px] h-[760px] max-h-[calc(100dvh_-_120px)] min-h-[520px] bg-card border border-line rounded-[22px] overflow-hidden flex flex-col"><div class="bg-card border-b border-line px-4 py-2.5 flex items-center gap-3"><img src="${LOGO}" alt="NOTICE" class="lg-d h-6 w-auto shrink-0"><div class="leading-tight"><div class="text-xs text-mute">Kecamatan Umbul Harjo · Kota Yogyakarta</div></div>${S.auth ? `<button onclick="out()" aria-label="Keluar" class="ml-auto flex items-center gap-1 text-xs font-medium px-2.5 py-2 rounded-md border border-line">${ic('log-out', 'w-4 h-4')}Keluar</button>` : ''}</div><div id="sc" class="flex-1 overflow-y-auto p-4">${[w1, w2, w3][S.tab - 1]()}</div><nav class="grid grid-cols-3 border-t border-line">${T.map((x, i) => `<button onclick="tab(${i + 1})"${S.tab == i + 1 ? ' aria-current="page"' : ''} class="py-2.5 flex flex-col items-center gap-0.5 text-xs font-semibold ${S.tab == i + 1 ? 'text-brand' : 'text-mute'}">${ic(x[1])}${i + 1}. ${x[0]}</button>`).join('')}</nav></div></div>`;
}

// Tab Masuk. Kalau belum login, menampilkan form login (lf); kalau sudah login, menampilkan sambutan dan NIK yang disamarkan.
function w1() {
  if (S.auth)
    return `<div class="py-6"><div class="flex items-center gap-3"><div class="w-12 h-12 rounded-full bg-brandbg text-brand grid place-items-center">${ic('user-round', 'w-6 h-6')}</div><div><h2 class="font-semibold text-lg leading-tight">Selamat datang, Warga</h2><p class="text-sm text-mute">NIK ${S.nik.slice(0, 6)}••••••${S.nik.slice(-4)}</p></div></div><div class="mt-4 rounded-lg bg-okbg text-ok text-sm p-3 flex gap-2 items-start">${ic('badge-check', 'w-5 h-5 shrink-0')}<span>Akun terverifikasi sebagai warga Kecamatan Umbul Harjo.</span></div><button class="btn b-p mt-5" onclick="tab(2)">Lihat Usulan Warga</button><button class="btn b-o mt-2" onclick="out()">${ic('log-out')}Keluar dari Akun</button></div>`;
  return lf('warga');
}
/** Warga yang sudah masuk hanya boleh mendukung usulan di kelurahannya sendiri (sesuai alamat NIK). */
const tk = (p) => S.auth && p.kel != S.kelWarga;
const card = (p) =>
  `<div id="c${p.id}" class="card p-4 mb-3"><div class="flex justify-between gap-2"><div class="flex flex-wrap gap-1"><span class="text-xs font-semibold px-2 py-1 rounded-full bg-soft">${p.kat}</span>${p.gov ? `<span class="text-xs font-semibold px-2 py-1 rounded-full bg-brandbg text-brand">Usulan Pemerintah</span>` : ''}</div><span class="text-sm text-mute flex items-center gap-1">${ic('map-pin', 'w-4 h-4')}Kel. ${p.kel}</span></div><h3 class="font-bold text-base mt-2">${p.t}</h3>${p.lok ? `<p class="text-sm text-mute mt-1 flex items-start gap-1">${ic('map-pin', 'w-4 h-4 shrink-0 mt-0.5')}${p.lok}</p>` : ''}<p class="text-sm text-mute mt-1">${p.d}</p>${fotoGaleri(p.fotos)}${p.gov ? `<p class="text-sm text-mute mt-1.5">Diajukan oleh ${p.png} · Anggaran ${rp(p.pagu)}</p>` : ''}<div class="mt-3 flex items-baseline gap-1.5"><b class="text-xl">${p.v}</b><span class="text-sm text-mute">warga mendukung</span></div>${tk(p) ? `<button class="btn b-o mt-2" disabled>${ic('lock')}Hanya untuk warga Kel. ${S.kelWarga}</button>` : `<button class="btn mt-2 ${hv(p) ? 'b-d' : 'b-g'}" ${hv(p) ? 'disabled' : ''} onclick="vote(${p.id})">${hv(p) ? ic('check') + 'Sudah Didukung' : ic('thumbs-up') + 'Dukung Usulan (Vote)'}</button>`}</div>`;

// Tab Usulan. Menampilkan filter kelurahan & kategori, tombol "Ajukan Usulan Baru", dan kartu-kartu usulan yang sudah lolos verifikasi lengkap dengan tombol Dukung (Vote).
function w2() {
  const L = P.filter(
    (p) => p.kel == S.kel && p.st == 'terverifikasi' && (S.kat == 'Semua' || p.kat == S.kat)
  );
  return `<div class="grid grid-cols-2 gap-2">${sel(K, S.kel, 'S.kel=this.value;render()', 'Kel. ')}${sel(['Semua', ...KT], S.kat, 'S.kat=this.value;render()')}</div><button class="btn b-g my-3" onclick="openForm()">${ic('plus')}Ajukan Usulan Baru</button><p class="text-sm text-mute mb-2">${L.length} usulan terverifikasi di Kelurahan ${S.kel}</p>${S.auth && S.kel != S.kelWarga ? `<div class="mb-3 rounded-lg bg-warnbg text-warn text-sm p-3 flex gap-2">${ic('info', 'w-4 h-4 shrink-0 mt-0.5')}<span>Anda sedang melihat kelurahan lain. Dukungan dan usulan hanya untuk Kelurahan ${S.kelWarga}, sesuai alamat pada NIK Anda.</span></div>` : ''}${L.map(card).join('') || `<div class="card p-6 text-center text-mute">${ic('inbox', 'w-8 h-8 mx-auto')}<p class="mt-2">Belum ada usulan terverifikasi di sini. Ajukan usulan pertama Anda.</p></div>`}`;
}

// Menangani klik tombol dukung.
function vote(id) {
  if (!S.auth) {
    toast('Masuk terlebih dahulu');
    return tab(1);
  }
  const p = g(id);
  if (hv(p)) return;
  if (tk(p)) return toast('Anda hanya dapat mendukung usulan di Kelurahan ' + S.kelWarga);
  if (!S.demo) return R.vote(id);
  p.vn.push(S.nik);
  p.v++;
  burst($('#c' + id));
  $('#c' + id).outerHTML = card(p);
  icons();
  toast('Dukungan tercatat. 1 NIK = 1 dukungan per usulan.');
}

// Membuka halaman formulir Ajukan Usulan Baru
function openForm() {
  if (!S.auth) {
    toast('Masuk terlebih dahulu');
    return tab(1);
  }
  fotoBaru();
  $('#ph').insertAdjacentHTML(
    'beforeend',
    `<div id="fm" class="absolute inset-0 z-20 bg-card flex flex-col"><div class="flex items-center justify-between p-4 border-b border-line"><b class="text-lg">Ajukan Usulan Baru</b><button onclick="S.ph=null;$('#fm').remove()" aria-label="Tutup" class="p-1">${ic('x', 'w-6 h-6')}</button></div><div class="flex-1 overflow-y-auto p-4 space-y-3">
<div><label class="lbl">Judul Usulan</label><input id="f1" class="inp" placeholder="Contoh: Perbaikan Jalan Gang Mawar"></div>
<div><label class="lbl">Kelurahan</label><input id="fk" class="inp" value="${S.kelWarga}" disabled><p class="text-xs text-mute mt-1">Usulan dikirim ke operator Kelurahan ${S.kelWarga}, sesuai data kependudukan Anda.</p></div>
<div><label class="lbl">Kategori</label><select id="f3" class="inp">${KT.map((k) => `<option>${k}</option>`).join('')}</select></div>
<div><label class="lbl">Lokasi / patokan</label><input id="f5" class="inp" placeholder="Contoh: depan Masjid Al-Ikhlas, Gang Melati"><div class="grid grid-cols-2 gap-3 mt-2"><div><label class="lbl">RT</label><input id="f6" inputmode="numeric" maxlength="3" class="inp" placeholder="03"></div><div><label class="lbl">RW</label><input id="f7" inputmode="numeric" maxlength="3" class="inp" placeholder="01"></div></div><p class="text-sm text-mute mt-1">Membantu operator menemukan lokasi dengan cepat.</p></div>
<div><label class="lbl">Deskripsi</label><textarea id="f4" rows="3" class="inp py-3" placeholder="Jelaskan masalah dan manfaatnya"></textarea></div>
<div><label class="lbl">Upload Foto</label><label class="btn b-o cursor-pointer">${ic('camera')}Pilih / Ambil Foto<input type="file" accept="image/*" multiple class="hidden" onchange="pho(this)"></label><p class="text-xs text-mute mt-1.5">${FOTO_KET}</p><div id="pi" class="mt-2 flex flex-wrap gap-2"></div></div>
<p id="fe" class="text-bad text-sm"></p><button class="btn b-g" onclick="sub()">${ic('send')}Kirim Usulan</button></div></div>`
  );
  icons();
}

// memvalidasi dan mengirim ke server.
function sub() {
  const v = (i) => $('#f' + i).value.trim();
  if (!v(1) || !v(4) || !v(5))
    return ($('#fe').textContent = 'Judul, lokasi, dan deskripsi wajib diisi.');
  const rt = v(6).replace(/\D/g, ''),
    rw = v(7).replace(/\D/g, '');
  if (S.fo.sibuk) return ($('#fe').textContent = 'Foto masih diproses, tunggu sebentar.');
  if (!S.demo)
    return R.submit({
      foto: S.fo.f,
      judul: v(1),
      kategori: v(3),
      deskripsi: v(4),
      lokasi: v(5),
      rt: v(6),
      rw: v(7),
    });
  const p = {
    id: Math.max(...P.map((x) => x.id)) + 1,
    kel: S.kelWarga,
    t: esc(v(1)),
    kat: v(3),
    st: 'menunggu',
    v: 0,
    pagu: 0,
    d: esc(v(4)),
    lok: esc(v(5)) + (rt || rw ? ` (RT ${rt || '-'}/RW ${rw || '-'})` : ''),
    mine: true,
    note: '',
    vn: [],
    age: 0,
    fotos: [...S.fo.f],
  };
  fotoBaru();
  P.push(p);
  ntf(`Usulan “${p.t}” berhasil dikirim dan menunggu verifikasi Kelurahan ${p.kel}.`);
  $('#fm').remove();
  toast('Usulan terkirim ke operator Kelurahan ' + p.kel);
  tab(3);
}

// Tab Status. Menampilkan daftar usulan buatan warga itu sendiri (lengkap dengan status dan catatan operator jika ada) serta daftar log notifikasi WhatsApp/Email.
function w3() {
  if (!S.auth)
    return `<div class="text-center py-10 text-mute">${ic('lock', 'w-8 h-8 mx-auto')}<p class="mt-2">Masuk dengan OTP untuk melihat status usulan Anda.</p><button class="btn b-p mt-4" onclick="tab(1)">Masuk</button></div>`;
  return `<h2 class="text-xl font-bold mb-3">Usulan Saya</h2>${P.filter((p) => p.mine)
    .map(
      (p) =>
        `<div class="card p-4 mb-3"><h3 class="font-bold">${p.t}</h3><p class="text-sm text-mute my-1.5">Kel. ${p.kel}${p.lok ? ` · ${p.lok}` : ''}</p>${fotoGaleri(p.fotos, 'h-16 w-16')}${bd(p.st)}${p.note ? `<p class="text-sm mt-2 p-2 rounded-lg bg-soft"><b>Catatan operator:</b> ${p.note}</p>` : ''}</div>`
    )
    .join(
      ''
    )}<h3 class="font-bold flex items-center gap-2 mt-5 mb-2">${ic('bell')}Log Notifikasi Otomatis</h3>${N.map(nb).join('')}`;
}
