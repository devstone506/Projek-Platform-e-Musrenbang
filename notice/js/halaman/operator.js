/* ============================================================
   NOTICE · js/halaman/operator.js
   Dashboard operator kelurahan
   Antrean verifikasi, detail usulan, keputusan, dan form usulan pemerintah.
   ============================================================ */

// Menyaring usulan khusus di kelurahan operator tersebut (mengutamakan yang berstatus menunggu dan paling lama antre), lalu merangkainya menjadi baris-baris tabel.
const opL = () => {
  const q = S.q.trim().toLowerCase();
  return P.filter((p) => p.kel == S.kelOp)
    .sort((a, b) => (a.st != 'menunggu') - (b.st != 'menunggu') || b.age - a.age)
    .filter(
      (p) =>
        (!S.f || S.f.split(',').includes(p.st)) &&
        (S.kf == 'Semua' || p.kat == S.kf) &&
        (!q || p.t.toLowerCase().includes(q))
    );
};

const orows = () =>
  opL()
    .map(
      (p, i) =>
        `<tr class="[&>td]:px-4 [&>td]:py-3"><td>${i + 1}</td><td class="font-semibold min-w-[220px]">${p.t}</td><td class="whitespace-nowrap">${p.png || p.nm || (p.mine ? 'Warga Demo (Anda)' : NM[p.id % 6])}</td><td>${p.kat}</td><td class="whitespace-nowrap">${rp(p.pagu)}</td><td class="whitespace-nowrap">${p.st == 'menunggu' ? `<span class="${p.age > 3 ? 'text-bad font-semibold' : ''}">${p.age} hari</span>` : '-'}</td><td>${bd(p.st)}</td><td><button class="btn b-p !w-auto !min-h-[40px] !text-sm whitespace-nowrap" onclick="dm(${p.id})">${p.st == 'menunggu' || p.st == 'revisi' ? 'Periksa / Verifikasi' : 'Lihat Detail'}</button></td></tr>`
    )
    .join('') ||
  `<tr><td colspan="8" class="p-6 text-center text-mute">Tidak ada usulan yang cocok.</td></tr>`;

// Menampilkan keseluruhan dashboard operator
function op() {
  const jt = (n) => 'Rp ' + Math.round(n * 1e6).toLocaleString('id-ID'),
    A = P.filter((p) => p.kel == S.kelOp),
    c = (s) => A.filter((p) => p.st == s).length,
    sm = (s) => A.filter((p) => p.st == s).reduce((a, p) => a + p.pagu, 0),
    pv = sm('terverifikasi'),
    pm = sm('menunggu'),
    old = A.filter((p) => p.st == 'menunggu' && p.age > 3).length;
  return `<div class="flex flex-wrap items-center justify-between gap-3 mb-4"><div class="flex items-center gap-3"><div class="w-12 h-12 rounded-full bg-brandbg text-brand grid place-items-center">${ic('user-round', 'w-6 h-6')}</div><div><h1 class="text-xl font-bold">Operator Kelurahan ${S.kelOp}</h1><p class="text-sm text-mute">Panel verifikasi usulan warga</p></div></div><div class="flex flex-wrap items-center gap-2"><button class="btn b-g !w-auto !min-h-[40px] !text-sm" onclick="opForm()">${ic('plus', 'w-4 h-4')}Usulan Pemerintah</button><span class="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-okbg text-ok text-sm font-medium">${pulse}${ic('wifi', 'w-4 h-4')}Terhubung ke jaringan Pemkot</span></div></div>
<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">${stat('Total usulan masuk', A.length, 'inbox', 'brand')}${stat('Menunggu verifikasi', c('menunggu'), 'clock', 'warn', old + ' antre lebih dari 3 hari')}${stat('Terverifikasi', c('terverifikasi'), 'circle-check', 'ok')}${stat('Revisi / Ditolak', c('revisi') + c('ditolak'), 'circle-x', 'bad')}</div>
<div class="card p-4 mb-4"><div class="flex flex-wrap justify-between gap-2 text-sm"><b>Pagu usulan terverifikasi Kel. ${S.kelOp}</b><span>${jt(pv)} dari plafon ${jt(PLAFON)}</span></div><div class="h-2 rounded bg-soft mt-2"><div class="h-full rounded ${pv > PLAFON ? 'bg-bad' : 'bg-ok'}" style="width:${Math.min((pv / PLAFON) * 100, 100)}%"></div></div><p class="text-xs text-mute mt-2">Sisa plafon ${jt(Math.max(PLAFON - pv, 0))} · Pagu menunggu verifikasi ${jt(pm)}${pv + pm > PLAFON ? ' · <b class="text-bad">jika semua disetujui melebihi plafon</b>' : ''}</p></div>
${S.f ? `<div class="flex items-center justify-between gap-2 mb-2 text-sm"><span class="text-mute">Filter aktif: <b class="text-ink">${{ menunggu: 'Menunggu Verifikasi', 'terverifikasi,revisi,ditolak': 'Sudah Diputuskan' }[S.f]}</b></span><button class="text-brand font-medium underline" onclick="fl('','o1','Semua Usulan')">Tampilkan semua</button></div>` : ''}
<div class="flex flex-wrap gap-2 mb-3"><input class="inp flex-1 min-w-[200px]" placeholder="Cari judul usulan" value="${esc(S.q)}" oninput="S.q=this.value;$('#ob').innerHTML=orows();icons()"><select class="inp !w-auto" onchange="S.kf=this.value;$('#ob').innerHTML=orows();icons()">${['Semua', ...KT].map((k) => `<option ${k == S.kf ? 'selected' : ''}>${k}</option>`).join('')}</select></div>
<div id="o1" class="card overflow-x-auto scroll-mt-20"><table class="w-full text-sm text-left"><thead class="bg-soft text-mute"><tr class="[&>th]:px-4 [&>th]:py-3 [&>th]:font-semibold"><th>No</th><th>Usulan</th><th>Pengusul</th><th>Kategori</th><th>Pagu</th><th>Usia antrean</th><th>Status</th><th>Aksi</th></tr></thead><tbody id="ob" class="divide-y divide-line">${orows()}</tbody></table></div>
<h3 id="o2" class="font-bold flex items-center gap-2 mt-5 mb-2 scroll-mt-20">${ic('message-circle')}Log Notifikasi WhatsApp ke Warga</h3><div class="max-w-xl">${N.slice(0, 4).map(nb).join('')}</div>
<h3 class="font-bold flex items-center gap-2 mt-5 mb-2">${ic('history')}Riwayat Keputusan</h3><div class="card p-3 text-sm max-w-xl">${
    LOG.length
      ? LOG.slice(0, 5)
          .map(
            (l) =>
              `<div class="py-1 border-b border-line last:border-0"><span class="text-xs text-mute">${l.t}</span> ${l.m}</div>`
          )
          .join('')
      : '<span class="text-mute">Belum ada keputusan pada sesi ini.</span>'
  }</div>`;
}

// Formulir khusus operator untuk menambahkan Usulan Pemerintah yang langsung berstatus terverifikasi dan langsung masuk ke tahap voting warga.
function opForm() {
  fotoBaru();
  const pilih = `<div><label class="lbl">Kelurahan</label><input class="inp" value="${S.kelOp}" disabled><p class="text-xs text-mute mt-1">Operator hanya dapat mengusulkan untuk kelurahannya sendiri.</p></div>`;
  modal(
    `<div class="space-y-3 text-sm"><div class="rounded-lg bg-brandbg text-brand p-3 flex gap-2">${ic('info', 'w-4 h-4 shrink-0 mt-0.5')}<span>Untuk usulan pembangunan dari pemerintah. Tidak perlu antre verifikasi: usulan langsung tampil di Portal Warga Kelurahan ${S.kelOp} dan dapat divoting warga.</span></div>
<div><label class="lbl">Judul usulan</label><input id="o_t" class="inp" placeholder="Contoh: Pembangunan Drainase Jalan Imogiri Timur"></div>
<div class="grid sm:grid-cols-2 gap-3"><div><label class="lbl">Kategori</label><select id="o_k" class="inp">${KT.map((k) => `<option>${k}</option>`).join('')}</select></div><div><label class="lbl">Sumber program</label><select id="o_s" class="inp"><option>Program Pemerintah Kota</option><option>Program Kecamatan</option><option>Program Kelurahan</option></select></div></div>
${pilih}
<div><label class="lbl">Instansi pengusul</label><input id="o_n" class="inp" placeholder="Contoh: Dinas PUPKP Kota Yogyakarta"></div>
<div><label class="lbl">Deskripsi dan manfaat</label><textarea id="o_d" rows="3" class="inp py-3" placeholder="Jelaskan rencana pembangunan dan manfaatnya bagi warga"></textarea></div>
<div><label class="lbl">Pagu anggaran (Rp)</label>${rpi('o_p', '', 'Contoh: 250.000.000')}</div>
<div><label class="lbl">Foto / gambar rencana (opsional)</label><label class="btn b-o cursor-pointer">${ic('camera')}Pilih / Ambil Foto<input type="file" accept="image/*" multiple class="hidden" onchange="pho(this)"></label><p class="text-xs text-mute mt-1.5">${FOTO_KET}</p><div id="pi" class="mt-2 flex flex-wrap gap-2"></div></div>
<p id="oe" class="text-bad text-sm min-h-[1.25rem]"></p><button class="btn b-g" onclick="opSub()">${ic('send')}Publikasikan ke Portal Warga</button></div>`,
    'Ajukan Usulan Pemerintah'
  );
}

function opSub() {
  const v = (i) => $('#o_' + i).value.trim(),
    pg = rin('#o_p');
  if (!v('t') || !v('n') || !v('d'))
    return ($('#oe').textContent = 'Judul, instansi pengusul, dan deskripsi wajib diisi.');
  if (!(pg > 0)) return ($('#oe').textContent = 'Pagu anggaran wajib diisi (lebih dari 0).');
  if (S.fo.sibuk) return ($('#oe').textContent = 'Foto masih diproses, tunggu sebentar.');
  if (!S.demo)
    return R.submitGov({
      foto: S.fo.f,
      judul: v('t'),
      kategori: v('k'),
      instansi: v('n'),
      sumber: v('s'),
      deskripsi: v('d'),
      pagu_rp: Math.round(pg * 1e6),
    });
  const p = {
    id: Math.max(...P.map((x) => x.id)) + 1,
    kel: S.kelOp,
    t: esc(v('t')),
    kat: v('k'),
    st: 'terverifikasi',
    v: 0,
    pagu: pg,
    d: esc(v('d')),
    mine: false,
    gov: true,
    png: esc(v('n')),
    src: v('s'),
    note: '',
    vn: [],
    age: 0,
    fotos: [...S.fo.f],
  };
  P.push(p);
  LOG.unshift({
    t: hm(),
    m: `${p.t}: usulan pemerintah (${p.png}), masuk voting warga · pagu ${rp(p.pagu)}`,
  });
  ntf(`Usulan pembangunan “${p.t}” dari ${p.png} dibuka untuk voting warga Kelurahan ${p.kel}.`);
  fotoBaru();
  cm();
  S.f = '';
  S.q = '';
  S.kf = 'Semua';
  render();
  toast('Usulan dipublikasikan ke Portal Warga Kelurahan ' + S.kelOp);
}

// Membuka pop-up Detail Usulan
function dm(id) {
  const p = g(id),
    pend = p.st == 'menunggu' || p.st == 'revisi';
  modal(
    `<div class="grid md:grid-cols-[3fr_2fr] gap-4">${p.fotos && p.fotos.length ? fotoPenampil(p.fotos) : `<div class="min-h-[180px] rounded-xl bg-soft border-2 border-dashed border-line grid place-items-center text-mute text-sm text-center p-2"><div>${ic('image', 'w-10 h-10 mx-auto')}Tidak ada foto yang dilampirkan</div></div>`}<dl class="space-y-2 text-sm">${[['Judul', p.t], ['Kelurahan', p.kel], ...(p.lok ? [['Lokasi', p.lok]] : []), ['Kategori', p.kat], ['Pengusul', p.png || p.nm || (p.mine ? 'Warga Demo (Anda)' : NM[p.id % 6])], ['Sumber usulan', p.src || 'Portal warga'], ['Estimasi anggaran (pagu)', rp(p.pagu)], ['Deskripsi', p.d]].map((r) => `<div><dt class="text-mute text-xs">${r[0]}</dt><dd class="font-semibold">${r[1]}</dd></div>`).join('')}<div>${bd(p.st)}</div></dl></div>
${pend ? `<div class="mt-4 rounded-lg border border-line p-3"><label class="lbl">Pagu hasil verifikasi (Rp)</label>${rpi('pg', p.pagu > 0 ? Math.round(p.pagu * 1e6).toLocaleString('id-ID') : '', 'Wajib diisi saat disetujui')}<p class="text-xs text-mute mt-1">Estimasi awal: ${rp(p.pagu)}</p><div class="mt-3 space-y-1.5 text-sm">${['Lokasi jelas dan sesuai wilayah kelurahan', 'Bukan lahan atau aset pribadi', 'Foto bukti / data pendukung ada', 'Tidak duplikat usulan lain'].map((c) => `<label class="flex gap-2 items-center"><input type="checkbox" class="ck w-4 h-4">${c}</label>`).join('')}</div></div><label class="lbl mt-3">Template alasan</label><select class="inp" onchange="$('#cat').value=this.value"><option value="">Pilih template (opsional)</option><option>Lahan berstatus milik pribadi, bukan aset kelurahan.</option><option>Data lokasi kurang jelas, mohon lengkapi keterangan dan foto.</option><option>Usulan sudah diajukan dengan judul serupa.</option></select><label class="lbl mt-3">Catatan / alasan keputusan <span class="font-normal text-mute">(wajib untuk Revisi dan Tolak)</span></label><textarea id="cat" rows="2" class="inp py-3"></textarea><p id="ce" class="text-bad text-sm min-h-[1.25rem]"></p><div class="grid sm:grid-cols-3 gap-2"><button class="btn b-g" onclick="dec(${id},'terverifikasi')">${ic('circle-check')}Setujui ke Tahap Voting</button><button class="btn b-o !text-warn" onclick="dec(${id},'revisi')">${ic('pencil')}Minta Revisi</button><button class="btn b-o !text-bad" onclick="dec(${id},'ditolak')">${ic('circle-x')}Tolak Usulan</button></div>` : p.note ? `<p class="mt-4 p-3 rounded-lg bg-soft text-sm"><b>Catatan:</b> ${p.note}</p>` : ''}`,
    'Detail Usulan #' + id
  );
}

// Memvalidasi keputusan operator lalu mengirim keputusan ke server dan mencatat notifikasi untuk warga.
function dec(id, s) {
  const p = g(id),
    n = esc($('#cat').value.trim()),
    pg = rin('#pg');
  if (s == 'terverifikasi') {
    if (!(pg > 0))
      return ($('#ce').textContent = 'Pagu hasil verifikasi wajib diisi (lebih dari 0).');
    if (document.querySelectorAll('.ck:checked').length < 4)
      return ($('#ce').textContent = 'Lengkapi seluruh checklist verifikasi.');
    if (p.pagu > 0 && Math.round(pg * 1e6) != Math.round(p.pagu * 1e6) && !n)
      return ($('#ce').textContent = 'Pagu berubah dari estimasi warga, isi catatan alasan.');
  } else if (!n) return ($('#ce').textContent = 'Catatan alasan wajib diisi.');
  if (!S.demo) return R.decide(id, s, $('#cat').value.trim(), Math.round(pg * 1e6));
  if (s == 'terverifikasi') p.pagu = pg;
  LOG.unshift({
    t: new Date()
      .toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      .replace(':', '.'),
    m: `${p.t}: ${ST[s][0]}${s == 'terverifikasi' ? ' · pagu ' + rp(pg) : ''}`,
  });
  p.st = s;
  p.note = n;
  ntf(
    `Usulan “${p.t}” ${{ terverifikasi: 'telah diverifikasi dan masuk tahap voting', revisi: 'perlu direvisi', ditolak: 'ditolak' }[s]}${n ? ': ' + n : '.'}`
  );
  cm();
  render();
  toast('Keputusan tersimpan, notifikasi WhatsApp dikirim ke pengusul');
}
