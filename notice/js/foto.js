/* ============================================================
   NOTICE · js/foto.js
   Foto usulan: pilih (maks. 3), kecilkan di browser, pratinjau, kirim ke server, dan tampilkan lagi (galeri).
   Dipakai form warga (js/halaman/warga.js) dan form operator (js/halaman/operator.js).
   Foto disimpan server di tabel usulan_foto dan diambil lewat api/foto.php?id=... (lihat api/inc/foto.php).
   ============================================================ */

const FOTO_MAKS = 3; // harus sama dengan FOTO_MAKS_JUMLAH di api/inc/foto.php
const FOTO_ASLI_MB = 10; // batas ukuran file ASLI yang dipilih pengguna, per foto
const FOTO_ASLI_BYTE = FOTO_ASLI_MB * 1024 * 1024;
const FOTO_BYTE = 600 * 1024; // sasaran ukuran per foto setelah dikecilkan (server menolak > 800 KB)

/** Keterangan batas yang tampil di bawah tombol unggah (form warga dan form operator). Satu sumber supaya selalu sama. */
const FOTO_KET = `Maksimal ${FOTO_MAKS} foto, masing-masing maksimal ${FOTO_ASLI_MB} MB. Format JPG, PNG, atau WebP. Foto dikecilkan otomatis saat dikirim.`;

// Menyiapkan wadah kosong untuk menampung foto yang dipilih (maksimal 3 foto).
const fotoBaru = () => {
  S.fo = { f: [], sibuk: 0 };
};

/**
 * Kecilkan foto di browser: sisi terpanjang maks. 1280 px, disimpan sebagai JPEG.
 * Foto kamera ponsel (5-10 MB) jadi ratusan KB, dan data EXIF (termasuk lokasi GPS) ikut terbuang.
 * Mengembalikan data URL (data:image/jpeg;base64,...).
 */
function fotoKecil(file) {
  return new Promise((ok, gagal) => {
    const u = URL.createObjectURL(file);
    const im = new Image();
    im.onerror = () => {
      URL.revokeObjectURL(u);
      gagal(new Error('Foto tidak dapat dibaca. Pilih file JPG, PNG, atau WebP.'));
    };
    im.onload = () => {
      URL.revokeObjectURL(u);
      let sisi = 1280,
        mutu = 0.82,
        d = '';
      for (let i = 0; i < 8; i++) {
        const sk = Math.min(1, sisi / Math.max(im.naturalWidth, im.naturalHeight)),
          c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.naturalWidth * sk));
        c.height = Math.max(1, Math.round(im.naturalHeight * sk));
        const x = c.getContext('2d');
        x.fillStyle = '#fff'; // PNG transparan: latar putih, bukan hitam
        x.fillRect(0, 0, c.width, c.height);
        x.drawImage(im, 0, 0, c.width, c.height);
        d = c.toDataURL('image/jpeg', mutu);
        if (((d.length - 23) * 3) / 4 <= FOTO_BYTE) break; // 23 = panjang awalan "data:image/jpeg;base64,"
        mutu = Math.max(0.45, mutu - 0.1);
        sisi = Math.round(sisi * 0.85);
      }
      ok(d);
    };
    im.src = u;
  });
}

/** Tampilkan pesan di bawah form yang sedang terbuka (form warga: #fe, form operator: #oe). */
function fotoPesan(t) {
  const el = $('#fe') || $('#oe');
  if (el) el.textContent = t;
}

// Menampilkan kotak pratinjau kecil dari foto yang dipilih beserta tombol silang (×) untuk menghapusnya
function fotoPratinjau() {
  const el = $('#pi');
  if (!el) return;
  el.innerHTML =
    S.fo.f
      .map(
        (f, i) =>
          `<div class="relative"><img src="${f}" class="h-24 w-24 object-cover rounded-lg border border-line" alt="Pratinjau foto ${i + 1}"><button type="button" onclick="fotoHapus(${i})" aria-label="Hapus foto ${i + 1}" class="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-card border border-line text-bad font-bold leading-none">×</button></div>`
      )
      .join('') + (S.fo.sibuk ? '<span class="text-xs text-mute self-center">Memproses foto…</span>' : '');
}

function fotoHapus(i) {
  S.fo.f.splice(i, 1);
  fotoPratinjau();
}

// Dijalankan saat warga memilih file foto. Ia mengecek tipe (JPG/PNG/WebP), batas ukuran asli (maks. 10 MB), dan batas jumlah (maks. 3), lalu mengecilkannya satu per satu.
async function pho(input) {
  const fo = S.fo, // simpan wadahnya: bila form ditutup/dibuka ulang di tengah proses, foto lama tidak ikut masuk ke form baru
    dipilih = [...input.files];
  input.value = ''; // supaya foto yang sama bisa dipilih lagi
  if (!dipilih.length) return;
  const salah = [],
    bagus = [];
  for (const f of dipilih) {
    if (f.type && !/^image\/(jpe?g|png|webp)$/i.test(f.type)) salah.push(`“${f.name}” bukan JPG, PNG, atau WebP.`);
    else if (f.size > FOTO_ASLI_BYTE)
      salah.push(
        `“${f.name}” berukuran ${(f.size / 1048576).toLocaleString('id-ID', { maximumFractionDigits: 1 })} MB, melebihi batas ${FOTO_ASLI_MB} MB.`
      );
    else bagus.push(f);
  }
  const ruang = Math.max(0, FOTO_MAKS - fo.f.length - fo.sibuk),
    pakai = bagus.slice(0, ruang);
  if (bagus.length > ruang) salah.push(`Maksimal ${FOTO_MAKS} foto per usulan.`);
  fotoPesan(salah.join(' '));
  if (!pakai.length) return;
  fo.sibuk += pakai.length;
  fotoPratinjau();
  for (const f of pakai) {
    try {
      fo.f.push(await fotoKecil(f));
    } catch (e) {
      if (S.fo === fo) fotoPesan(e.message);
    }
    fo.sibuk--;
    if (S.fo === fo) fotoPratinjau();
  }
}

/** Alamat gambar: angka = id foto di server (api/foto.php), teks = alamat langsung (Mode demo, data URL). */
const fotoSrc = (f) => (typeof f == 'number' ? 'api/foto.php?id=' + f : f);

/** Deretan foto. `ukuran` = kelas Tailwind tinggi/lebar. Foto dari server bisa diketuk untuk dibuka penuh di tab baru. */

// Menampilkan deretan foto kecil yang bisa diklik untuk dibuka ukuran penuh di tab baru.
const fotoGaleri = (fs, ukuran = 'h-20 w-20') =>
  fs && fs.length
    ? `<div class="flex flex-wrap gap-2 my-2">${fs
        .map((f, i) => {
          const img = `<img src="${fotoSrc(f)}" loading="lazy" class="${ukuran} object-cover rounded-lg border border-line" alt="Foto usulan ${i + 1}">`;
          return typeof f == 'number' ? `<a href="${fotoSrc(f)}" target="_blank" rel="noopener">${img}</a>` : img;
        })
        .join('')}</div>`
    : '';

/**
 * Penampil foto besar untuk modal verifikasi operator: satu foto besar + deretan gambar kecil untuk berpindah.
 * Foto dari server bisa diketuk untuk dibuka ukuran penuh di tab baru.
 */
function fotoPenampil(fs) {
  const n = fs.length,
    server = typeof fs[0] == 'number',
    img = `<img data-big src="${fotoSrc(fs[0])}" class="w-full max-h-[26rem] object-contain" alt="Foto usulan">`,
    kecil =
      n > 1
        ? `<div class="flex flex-wrap gap-2 mt-2">${fs
            .map(
              (f, i) =>
                `<button type="button" data-src="${fotoSrc(f)}" onclick="fotoGanti(this,${i + 1},${n})" aria-label="Lihat foto ${i + 1}" class="rounded-lg overflow-hidden border border-line ${i ? '' : 'ring-2 ring-brand'}"><img src="${fotoSrc(f)}" class="h-16 w-16 object-cover" alt="Foto ${i + 1}"></button>`
            )
            .join('')}</div>`
        : '';
  return `<div data-fv><div class="rounded-xl bg-soft border border-line overflow-hidden">${server ? `<a href="${fotoSrc(fs[0])}" target="_blank" rel="noopener">${img}</a>` : img}</div>${kecil}<p class="text-xs text-mute mt-1.5"><span data-cap>${n > 1 ? `Foto 1 dari ${n}` : ''}</span>${n > 1 && server ? ' · ' : ''}${server ? 'ketuk gambar untuk membuka ukuran penuh' : ''}</p></div>`;
}

/** Ganti foto besar di penampil saat gambar kecilnya diketuk. */
function fotoGanti(el, n, total) {
  const v = el.closest('[data-fv]'),
    a = v.querySelector('a');
  v.querySelector('img[data-big]').src = el.dataset.src;
  if (a) a.href = el.dataset.src;
  v.querySelectorAll('button[data-src]').forEach((b) => b.classList.remove('ring-2', 'ring-brand'));
  el.classList.add('ring-2', 'ring-brand');
  v.querySelector('[data-cap]').textContent = `Foto ${n} dari ${total}`;
}
