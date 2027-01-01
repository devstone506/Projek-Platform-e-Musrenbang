/* ============================================================
   NOTICE · js/autentikasi.js
   Masuk, OTP, dan keluar
   fungsi autentikasi.js : Mengatur seluruh tampilan dan alur login untuk warga maupun petugas
   ============================================================ */

let TM;
// mengeluarkan warga
function out() {
  if (!S.demo)
    API.call('warga', 'logout', {})
      .then((d) => {
        R.apply(d.data);
        render();
      })
      .catch(() => {});
  clearInterval(TM);
  S.auth = false;
  S.otp = false;
  S.pend = null;
  if (!S.rem) {
    S.nik = '';
    S.hp = '';
  }
  S.tab = 1;
  render();
  toast('Anda sudah keluar dari akun');
}

// membuat formulir login (NIK + No. HP untuk warga, atau Username + Password untuk operator/admin), lengkap dengan tombol "Lihat/Sembunyikan" password.
const seg = (m) =>
  !S.demo
    ? ''
    : `<div class="grid grid-cols-2 gap-1 bg-soft p-1 rounded-lg text-sm font-medium mb-4">${[
        ['warga', 'Warga'],
        ['op', 'Operator'],
      ]
        .map(
          (x) =>
            `<button onclick="setR('${x[0]}')" class="py-2.5 rounded-md ${m == x[0] ? 'bg-btn text-onb' : 'text-mute'}">${x[1]}</button>`
        )
        .join('')}</div>`;

function lf(m) {
  if (S.pend && S.pend.m == m) return otpStep(m);
  const op = m == 'op';
  return `${seg(m)}${op ? `<label class="lbl">Username</label>${fld('user-round', `<input id="un" class="inp !pl-11" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="operator@kelurahan atau admin@kecamatan" value="${esc(S.un)}" oninput="S.un=this.value">`)}<label class="lbl mt-4">Kata sandi</label><div class="relative">${ic('lock', 'w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-mute pointer-events-none')}<input id="pw" type="password" class="inp !pl-11 !pr-24" autocomplete="current-password" onkeydown="if(event.key=='Enter')cred('op')"><button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-brand px-1" onclick="const i=$('#pw');i.type=i.type=='password'?'text':'password';this.textContent=i.type=='password'?'Lihat':'Sembunyikan'">Lihat</button></div>` : `<label class="lbl">NIK (16 digit) <span id="nc" class="font-normal text-mute">${S.nik.length}/16</span></label>${fld('hash', `<input class="inp !pl-11" inputmode="numeric" maxlength="16" placeholder="3471xxxxxxxxxxxx" value="${S.nik}" oninput="S.nik=this.value=this.value.replace(/\\D/g,'');$('#nc').textContent=S.nik.length+'/16'">`)}<label class="lbl mt-4">Nomor HP aktif</label>${fld('phone', `<input class="inp !pl-11" type="tel" placeholder="08xxxxxxxxxx" value="${esc(S.hp)}" oninput="S.hp=this.value">`)}`}
<label class="flex items-center gap-2.5 mt-4 text-sm text-mute cursor-pointer"><input type="checkbox" class="w-4 h-4" ${S.rem ? 'checked' : ''} onchange="S.rem=this.checked">Ingat saya di perangkat ini</label>
<p id="er" class="text-bad text-sm min-h-[1.5rem] mt-2"></p><button class="btn b-p" onclick="cred('${m}')">Masuk</button>
<button class="text-sm text-brand font-medium underline mt-2 w-full py-2 ${S.demo ? '' : 'hidden'}" onclick="demo('${m}')">Isi akun demo${op ? ' Operator' : ''}</button>${op && S.demo ? `<button class="text-sm text-brand font-medium underline w-full py-2" onclick="demo('bp')">Isi akun demo Admin Kecamatan</button>` : ''}
<div class="mt-2 rounded-lg bg-soft p-3 text-xs text-mute flex gap-2">${ic('info', 'w-4 h-4 shrink-0')}<span>${op ? 'Khusus petugas terdaftar lewat jaringan Pemkot (VPN). Masuk cukup dengan username dan kata sandi, tanpa OTP.' : 'Kode OTP WhatsApp diminta setelah masuk, hanya sekali. Setelah terverifikasi, masuk berikutnya tidak perlu OTP lagi. NIK dan nomor HP hanya dipakai untuk verifikasi warga (<button type="button" class="underline text-brand" onclick="info(\'privasi\')">Kebijakan Privasi</button>).'}</span></div>`;

}
// Menampilkan halaman verifikasi OTP 6 kotak angka beserta hitung mundur waktu berlaku (tick() & fmt()).
function otpStep(m) {
  return `${seg(m)}<h2 class="text-xl font-semibold">Verifikasi Perangkat</h2><p class="text-sm text-mute mb-3">NIK ${S.nik.slice(0, 6)}••••••${S.nik.slice(-4)} berhasil dicek. Kirim kode OTP ke nomor ${esc(S.hp)} untuk menyelesaikan masuk. Cukup sekali, setelah itu tidak perlu OTP lagi.</p><p id="er" class="text-bad text-sm min-h-[1.5rem]"></p><div class="space-y-2"><button class="btn b-g" onclick="sendO('WhatsApp')">${ic('message-circle')}Kirim Kode OTP via WhatsApp</button><button class="btn b-o" onclick="sendO('SMS')">${ic('smartphone')}Kirim via SMS</button></div>${S.otp ? otpBox() : ''}<button class="text-sm text-mute underline mt-3 w-full py-2" onclick="clearInterval(TM);S.pend=null;S.otp=false;render()">Ganti NIK / nomor HP</button>`;
}

// Memeriksa isian form sebelum dikirim ke server
function cred(m) {
  if (m == 'op') {
    const u = S.un.trim().toLowerCase(),
      pw = $('#pw').value;
    if (!u || !pw) return err('Isi username dan kata sandi.');
    if (!S.demo) return R.loginPetugas(u, pw);
    const a = akunDemo(u);
    if (!a || pw != SANDI_DEMO) return err('Username atau kata sandi salah.');
    S.roles = [a.role]; // admin Kecamatan hanya dasbor rekap, operator hanya panel kelurahannya sendiri
    if (a.kel) S.kelOp = a.kel;
    return fin('op');
  }
  const hp = S.hp.replace(/\D/g, '');
  if (S.nik.length != 16) return err('NIK harus 16 digit.');
  if (hp.length < 10) return err('Nomor HP belum valid.');
  if (!S.demo) return R.loginWarga(hp);
  if (VER.includes(S.nik + '|' + hp)) return fin(m, 'Perangkat sudah terverifikasi, tanpa OTP');
  S.pend = { m };
  S.otp = false;
  render();
}

// mengisi akun contoh secara otomatis saat Mode demo aktif
function demo(m) {
  if (m == 'op' || m == 'bp') {
    S.un = m == 'bp' ? 'admin@kecamatan' : 'operator@giwangan';
    render();
    $('#pw').value = SANDI_DEMO;
    return;
  }
  S.nik = '3471012345678901';
  S.hp = '081298765432';
  render();
}

// membuka dasbor sesuai peran setelah berhasil login
function fin(m, msg) {
  S.pend = null;
  S.otp = false;
  if (m == 'op') {
    // Dasbor yang dibuka = hak akun ini (operator: panel kelurahannya; admin Kecamatan: dasbor rekap)
    S.ao = S.roles.includes('op');
    S.ab = S.roles.includes('bp');
    S.r = S.roles[0] || 'op';
    S.sb = 'Dashboard';
    S.ex = '';
  } else S.auth = true;
  render();
  toast(msg || 'Berhasil masuk');
}

// menampilkan halaman login khusus petugas
function gate() {
  return S.demo
    ? landing('op')
    : `<div class="max-w-md mx-auto mt-6 pb-6"><h1 class="text-2xl font-bold">Masuk Petugas</h1><p class="text-sm text-mute mt-1 mb-4">Khusus operator kelurahan dan admin Kecamatan. Setelah masuk, Anda langsung diarahkan ke dasbor sesuai akun: operator hanya untuk kelurahannya sendiri, admin Kecamatan hanya melihat rekapitulasi.</p><div class="card p-5 sm:p-6">${lf('op')}</div><button class="text-sm text-brand font-medium underline mt-4 py-2" onclick="location.hash=''">Kembali ke portal warga</button></div>`;
}

// mengeluarkan petugas
function lo() {
  if (!S.demo)
    API.call('operator', 'logout', {})
      .then((d) => {
        R.apply(d.data);
        render();
      })
      .catch(() => {});
  clearInterval(TM);
  S.ao = false;
  S.ab = false;
  if (!S.rem) {
    S.un = '';
    S.nik = '';
    S.hp = '';
  }
  S.pend = null;
  S.otp = false;
  render();
  toast('Anda sudah keluar');
}

// Menampilkan halaman verifikasi OTP 6 kotak angka beserta hitung mundur waktu berlaku (tick() & fmt()).
const otpBox = () =>
  `<div class="card p-4 mt-4"><p class="text-sm">Kode 6 digit dikirim via <b>${S.ch}</b> ke <b>${esc(S.hp)}</b></p><div class="flex justify-between gap-1.5 my-3">${[0, 1, 2, 3, 4, 5].map(() => `<input class="od w-11 h-14 text-center text-2xl font-semibold rounded-lg border border-line bg-card focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand" maxlength="1" inputmode="numeric" oninput="od(this)">`).join('')}</div><div class="flex justify-between text-sm"><span>Berlaku <b id="tm">${fmt(S.sec)}</b></span><span class="text-mute">OTP hari ini: ${S.sent}/3</span></div><button class="btn b-p mt-3" onclick="ver()">Verifikasi &amp; Masuk</button><button id="rs" class="btn b-o mt-2" ${S.sec > 0 || S.sent >= 3 ? 'disabled' : ''} onclick="sendO(S.ch)">Kirim Ulang Kode</button><p class="text-xs text-mute mt-2">Maksimal 3x permintaan OTP per hari.${S.demo ? ' Kode demo: 123456' : ''}</p></div>`;

// Otomatis memindahkan kursor ke kotak angka berikutnya saat mengetik kode OTP.
function od(e) {
  e.value = e.value.replace(/\D/g, '');
  if (e.value && e.nextElementSibling) e.nextElementSibling.focus();
}

// hitung mundur waktu
function tick() {
  clearInterval(TM);
  TM = setInterval(() => {
    S.sec--;
    const e = $('#tm');
    if (e) e.textContent = fmt(S.sec);
    const r = $('#rs');
    if (r) r.disabled = S.sec > 0 || S.sent >= 3;
    if (S.sec <= 0) clearInterval(TM);
  }, 1000);
}

// Menangani tombol kirim kode OTP (maks. 3x sehari) dan tombol verifikasi kode OTP.
function sendO(ch) {
  if (S.nik.length != 16) return err('NIK harus 16 digit.');
  if (S.hp.replace(/\D/g, '').length < 10) return err('Nomor HP belum valid.');
  if (S.sent >= 3) return err('Batas 3x OTP per hari tercapai. Coba lagi besok.');
  if (!S.demo) return R.kirimOtp(ch);
  S.sent++;
  S.ch = ch;
  S.otp = true;
  S.sec = 120;
  tick();
  render();
  toast('Kode OTP dikirim via ' + ch);
}

function ver() {
  const c = [...document.querySelectorAll('.od')].map((x) => x.value).join('');
  if (S.sec <= 0) return err('Kode kedaluwarsa. Kirim ulang kode.');
  if (!S.demo) return R.verifOtp(c);
  if (c != '123456') return err('Kode OTP salah.' + (S.demo ? ' Untuk demo gunakan 123456.' : ''));
  clearInterval(TM);
  VER.push(S.nik + '|' + S.hp.replace(/\D/g, ''));
  fin(S.pend ? S.pend.m : 'warga');
}
