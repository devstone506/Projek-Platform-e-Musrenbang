/* ============================================================
   NOTICE · js/server.js
   Penghubung UI <-> database (Mode demo mati).
   Server adalah sumber kebenaran: setiap aksi memanggil API, lalu snapshot
   dari server (usulan, notifikasi, riwayat, pengguna) dipasang ke P, N, LOG, S.
   Mode demo tetap memakai data contoh di memori (js/data-contoh.js).
   ============================================================ */

const R = {
  demoSeed: null,
  kirim: false, // true selama usulan sedang dikirim ke server
  sig: '', // sidik jari data server terakhir yang dipasang (dipakai poll)
  polling: false,

  /** Simpan data contoh sekali, supaya bisa dipulihkan saat Mode demo dinyalakan lagi. */
  snapDemo() {
    if (!R.demoSeed)
      R.demoSeed = {
        P: structuredClone(P),
        N: structuredClone(N),
        K: [...K],
        KT: [...KT],
        WARGA,
      };
  },
  toDemo() {
    const d = R.demoSeed;
    P.length = 0;
    P.push(...structuredClone(d.P));
    N.length = 0;
    N.push(...structuredClone(d.N));
    LOG.length = 0;
    K.length = 0;
    K.push(...d.K);
    KT.length = 0;
    KT.push(...d.KT);
    WARGA = d.WARGA;
    Object.assign(S, { kel: 'Giwangan', kelWarga: 'Giwangan', kelOp: 'Giwangan', who: '', peran: '', roles: [] });
    R.net(true);
  },
  /** Kosongkan data contoh sebelum data server tiba. */
  reset() {
    P.length = 0;
    N.length = 0;
    LOG.length = 0;
    WARGA = 0;
  },
  net(ok, msg) {
    const b = $('#net');
    if (!b) return;
    b.hidden = ok;
    if (!ok)
      b.textContent =
        (msg || 'Server database tidak terhubung.') +
        ' Aktifkan "Mode demo" di bawah untuk mencoba dengan data contoh.';
  },

  /** Mengamankan semua teks dari database (esc) agar aman saat dimasukkan ke layar HTML. */
  up: (p) => ({
    ...p,
    kel: esc(p.kel),
    t: esc(p.t),
    kat: esc(p.kat),
    d: esc(p.d),
    lok: esc(p.lok || ''),
    note: esc(p.note || ''),
    png: esc(p.png || ''),
    src: esc(p.src || ''),
    nm: esc(p.nm || ''), // nama warga pengusul (hanya dikirim ke petugas)
  }),

  /** Menerima paket data (snapshot) dari server lalu langsung memasangnya ke K, KT, P, N, LOG, WARGA, API.csrf, dan status login di S */
  apply(d) {
    API.csrf = d.csrf;
    R.sig = R.sidik(d);
    K.length = 0;
    K.push(...d.kelurahan.map(esc));
    KT.length = 0;
    KT.push(...d.kategori.map(esc));
    P.length = 0;
    P.push(...d.usulan.map(R.up));
    N.length = 0;
    N.push(...d.notifikasi.map((n) => ({ t: n.t, ch: n.ch, m: esc(n.m) })));
    LOG.length = 0;
    LOG.push(...d.riwayat.map((x) => ({ t: x.t, m: esc(x.m) })));
    WARGA = d.warga_terverifikasi;
    const u = d.user;
    S.auth = !!u && u.tipe == 'warga';
    S.who = u ? esc(u.nama) : '';
    if (u && u.tipe == 'warga') {
      S.nik = u.nik;
      S.kel = esc(u.kel);
      S.kelWarga = S.kel;
      S.roles = [];
      S.peran = '';
      S.ao = S.ab = false;
    } else if (u) {
      S.roles = u.roles;
      S.peran = u.peran;
      S.kelOp = esc(u.kel);
      S.ao = u.roles.includes('op');
      S.ab = u.roles.includes('bp');
      // sesi petugas yang sudah ada (muat ulang halaman): langsung ke dasbor yang menjadi haknya
      if (S.r != 'warga' && !u.roles.includes(S.r)) {
        S.r = u.roles[0] || 'op';
        S.sb = 'Dashboard';
      }
    } else {
      S.roles = [];
      S.peran = '';
      S.ao = S.ab = false;
    }
    if (!K.includes(S.kel)) S.kel = K[0] || '';
    R.net(true);
  },

  /** Sidik jari data yang tampil di layar. Berubah = ada usulan/notifikasi/riwayat baru di server. */
  sidik: (d) => JSON.stringify([d.usulan, d.notifikasi, d.riwayat, d.user && d.user.roles]),

  /** Mengecek apakah pengguna sedang mengetik atau membuka pop-up (supaya layar tidak ter-refresh mendadak saat sedang mengisi form). True bila layar sedang dipakai mengisi sesuatu: jangan digambar ulang dari bawah jari pengguna. */
  sibuk() {
    const a = document.activeElement;
    return !!($('#fm') || $('#modal').innerHTML || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)));
  },

  /** Gambar ulang tanpa melompatkan posisi gulir (halaman petugas dan layar ponsel warga). */
  refresh() {
    const y = scrollY,
      sc = $('#sc'),
      t = sc ? sc.scrollTop : 0;
    render();
    scrollTo(0, y);
    const s2 = $('#sc');
    if (s2) s2.scrollTop = t;
  },

  /**
   * Penghubung warga <-> operator: tanya server secara berkala. Usulan baru warga muncul di antrean
   * operator, dan keputusan operator muncul di status warga, tanpa muat ulang halaman.
   */
  async poll() {
    if (S.demo || R.polling || document.hidden || !(S.auth || S.ao || S.ab) || R.sibuk()) return;
    R.polling = true;
    try {
      const d = (await API.call('data')).data;
      if (S.demo || R.sig === R.sidik(d) || R.sibuk()) return; // tidak berubah / pengguna mulai mengetik: coba lagi nanti
      const lama = new Map(P.map((p) => [p.id, p.st])),
        masuk = S.auth || S.ao || S.ab;
      R.apply(d);
      if (masuk && !(S.auth || S.ao || S.ab)) toast('Sesi berakhir. Silakan masuk lagi.');
      else if (S.ao) {
        const n = P.filter((p) => p.st == 'menunggu' && p.kel == S.kelOp && !lama.has(p.id)).length;
        if (n) toast(n + ' usulan baru dari warga menunggu verifikasi');
      } else if (S.auth) {
        const u = P.find((p) => p.mine && lama.has(p.id) && lama.get(p.id) != p.st);
        if (u) toast('Status usulan “' + u.t + '”: ' + ST[u.st][0]);
      }
      R.refresh();
    } catch (e) {
      /* gagal sesaat: poll berikutnya mencoba lagi */
    } finally {
      R.polling = false;
    }
  },

  // Pengambilan data pertama kali saat website dibuka.
  async boot() {
    try {
      const d = await API.call('data');
      if (S.demo) return; // Mode demo dinyalakan selagi menunggu: abaikan respons lama
      R.apply(d.data);
    } catch (e) {
      if (S.demo) return;
      R.reset();
      R.net(false, e.message);
    }
    render();
  },

  /* ---------- fungsi aksi ke api ---------- */
  async loginWarga(hp) {
    try {
      const d = await API.call('warga', 'login', { nik: S.nik, hp });
      if (d.status == 'otp') {
        S.pend = { m: 'warga' };
        S.otp = false;
        S.sent = d.terkirim;
        render();
      } else {
        R.apply(d.data);
        fin('warga', d.pesan);
      }
    } catch (e) {
      err(e.message);
    }
  },
  async kirimOtp(ch) {
    try {
      const d = await API.call('warga', 'kirim_otp', { kanal: ch });
      S.sent = d.terkirim;
      S.ch = ch;
      S.otp = true;
      S.sec = d.detik;
      tick();
      render();
      toast('Kode OTP dikirim via ' + ch);
    } catch (e) {
      err(e.message);
    }
  },
  async verifOtp(kode) {
    try {
      const d = await API.call('warga', 'verifikasi_otp', { kode });
      clearInterval(TM);
      R.apply(d.data);
      fin(S.pend ? S.pend.m : 'warga');
    } catch (e) {
      err(e.message);
    }
  },
  async loginPetugas(username, password) {
    try {
      const d = await API.call('operator', 'login', { username, password });
      R.apply(d.data);
      fin('op');
    } catch (e) {
      err(e.message);
    }
  },
  async vote(id) {
    try {
      R.apply((await API.call('voting', 'dukung', { id })).data);
      const c = $('#c' + id);
      if (c) {
        c.outerHTML = card(g(id));
        icons();
      }
      toast('Dukungan tercatat. 1 NIK = 1 dukungan per usulan.');
    } catch (e) {
      toast(e.message);
    }
  },
  async submit(body) {
    if (R.kirim) return; // foto membuat pengiriman lebih lama: cegah ketukan ganda membuat usulan ganda
    R.kirim = true;
    if (body.foto && body.foto.length) toast('Mengirim usulan dan foto…');
    try {
      R.apply((await API.call('usulan', 'tambah', body)).data);
      fotoBaru();
      $('#fm').remove();
      toast('Usulan terkirim ke operator Kelurahan ' + S.kelWarga);
      tab(3);
    } catch (e) {
      $('#fe').textContent = e.message;
    } finally {
      R.kirim = false;
    }
  },
  async submitGov(body) {
    if (R.kirim) return;
    R.kirim = true;
    if (body.foto && body.foto.length) toast('Mengirim usulan dan foto…');
    try {
      R.apply((await API.call('usulan', 'tambah_pemerintah', body)).data);
      fotoBaru();
      cm();
      S.f = '';
      S.q = '';
      S.kf = 'Semua';
      render();
      toast('Usulan dipublikasikan ke Portal Warga Kelurahan ' + S.kelOp);
    } catch (e) {
      $('#oe').textContent = e.message;
    } finally {
      R.kirim = false;
    }
  },
  async decide(id, status, catatan, pagu_rp) {
    try {
      const body = { id, status, catatan };
      if (status == 'terverifikasi') body.pagu_rp = pagu_rp;
      R.apply((await API.call('usulan', 'putuskan', body)).data);
      cm();
      render();
      toast('Keputusan tersimpan. Notifikasi masuk antrean pengiriman WhatsApp.');
    } catch (e) {
      $('#ce').textContent = e.message;
    }
  },
};
R.snapDemo();
