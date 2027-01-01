/* ============================================================
   NOTICE · js/teks.js
   Teks statis
   Isi dialog Panduan, Kebijakan Privasi, dan Bantuan.
   ============================================================ */


// menyimpan isi teks tetap untuk 3 jendela pop-up informasi yang bisa dibuka warga
const INFO = {
  panduan: [
    'Panduan Singkat',
    '<ol class="space-y-3 text-sm list-decimal pl-5"><li><b>Masuk.</b> Warga masuk dengan NIK dan nomor HP. Kode OTP hanya diminta sekali per perangkat.</li><li><b>Ajukan usulan.</b> Isi judul, lokasi, dan deskripsi, lalu unggah foto bila ada.</li><li><b>Verifikasi.</b> Operator kelurahan memeriksa usulan. Hasilnya dikabari lewat WhatsApp atau email.</li><li><b>Dukung usulan.</b> Usulan yang lolos verifikasi dapat didukung warga: 1 NIK = 1 dukungan per usulan.</li><li><b>Rekapitulasi.</b> Usulan dengan dukungan terbanyak dibawa ke Musrenbang Kecamatan dan menjadi bahan RKPD.</li></ol>',
  ],
  privasi: [
    'Kebijakan Privasi (draf)',
    '<div class="space-y-3 text-sm"><p>NIK dan nomor HP dipakai untuk memastikan Anda warga Kecamatan Umbul Harjo, mencegah dukungan ganda, serta mengirim kode OTP dan kabar status usulan.</p><p>NIK ditampilkan tersamar. Data tidak dibagikan di luar kepentingan perencanaan pembangunan.</p><p>Permintaan koreksi atau penghapusan data dapat disampaikan ke Kantor Kecamatan Umbul Harjo.</p><p class="text-xs text-mute">Teks ini draf. Sesuaikan dengan kebijakan resmi Pemerintah Kota Yogyakarta dan UU Pelindungan Data Pribadi sebelum dipakai.</p></div>',
  ],
  bantuan: [
    'Bantuan',
    '<div class="space-y-3 text-sm"><p>Tidak bisa masuk, kode OTP tidak diterima, atau usulan belum diproses? Hubungi operator Kelurahan Anda atau Kantor Kecamatan Umbul Harjo.</p><p>Sebutkan judul usulan dan kelurahan Anda agar petugas dapat membantu lebih cepat.</p></div>',
  ],
};
