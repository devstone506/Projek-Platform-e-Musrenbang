/* ============================================================
   NOTICE · js/router.js
   Perutean dan render utama
   render(), pergantian peran/tab, hash #petugas, mode demo.
   ============================================================ */

let NV;

// Menggambar ulang seluruh tampilan
function render() {
  const nv = [S.r, S.tab, S.sb, S.auth, S.ao].join();
  $('#app').classList.toggle('nt-in', nv !== NV);
  NV = nv;
  $('#hd').innerHTML = head();
  $('#app').innerHTML = { warga: 1, op: S.ao, bp: S.ab }[S.r]
    ? S.r == 'warga'
      ? warga()
      : shell(S.r, { op, bp }[S.r]())
    : gate(S.r);
  icons();
}

// Mengganti peran tampilan (hanya berlaku saat Mode demo aktif)
const setR = (r) => {
  if (!S.demo) return; // pilihan peran hanya ada di Mode demo; akun nyata hanya punya satu dasbor
  S.r = r;
  S.sb = r == 'warga' ? '' : 'Dashboard';
  S.ex = '';
  S.dr = false;
  render();
  scrollTo(0, 0);
};

// Pindah tab di portal warga lalu menggambar ulang layar
const tab = (n) => {
  S.tab = n;
  render();
};

// Mengatur perpindahan halaman saat alamat URL berubah ke #petugas (langsung membuka halaman login petugas) atau kembali ke portal warga
function rt() {
  if (S.demo) return;
  const h = location.hash == '#petugas';
  if (h && S.r == 'warga') {
    S.r = 'op';
    S.sb = 'Dashboard';
  } else if (!h && S.r != 'warga' && !S.ao && !S.ab) S.r = 'warga';
  render();
  scrollTo(0, 0);
}
addEventListener('hashchange', rt);
if (location.hash == '#petugas') {
  S.r = 'op';
  S.sb = 'Dashboard';
}

// menyalakan atau mematikan Mode demo
function setDemo(v) {
  S.demo = v;
  if (v) R.toDemo();
  else {
    R.reset();
    R.boot();
  }
  S.ao = S.ab = S.auth = S.otp = false;
  S.pend = null;
  S.r = !v && location.hash == '#petugas' ? 'op' : 'warga';
  S.sb = S.r == 'warga' ? '' : 'Dashboard';
  const b = $('#dm');
  b.textContent = 'Mode demo: ' + (v ? 'aktif' : 'mati');
  b.setAttribute('aria-pressed', v);
  render();
  scrollTo(0, 0);
}
