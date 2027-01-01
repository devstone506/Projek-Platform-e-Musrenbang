/* ============================================================
   NOTICE · js/data-contoh.js
   Data demo & penyimpanan di memori
   Daftar usulan (P), notifikasi (N), riwayat keputusan (LOG), perangkat terverifikasi (VER), dan fungsi pengambil data. Ganti file ini saat tersambung ke backend.
   ============================================================ */

let WARGA = 14327; // mode server: jumlah warga terverifikasi dari database
const NM = [
  'Slamet Raharjo',
  'Sri Wahyuni',
  'Budi Santoso',
  'Rina Kusuma',
  'Agus Prasetyo',
  'Dewi Lestari',
];
const D = 'Hasil musyawarah warga dan telah diperiksa operator kelurahan.';
const P = [
  [
    1,
    'Giwangan',
    'Perbaikan Talud Sungai Gajah Wong',
    'Infrastruktur',
    'terverifikasi',
    212,
    450,
    'Talud longsor mengancam rumah warga di bantaran sungai saat musim hujan.',
  ],
  [
    2,
    'Giwangan',
    'Pemasangan PJU Gang Melati',
    'Infrastruktur',
    'terverifikasi',
    168,
    85,
    'Gang gelap pada malam hari, rawan kejahatan dan kecelakaan.',
  ],
  [
    3,
    'Giwangan',
    'Pelatihan UMKM Kuliner Ibu-ibu PKK',
    'Ekonomi',
    'terverifikasi',
    143,
    60,
    'Pelatihan pengemasan, perizinan PIRT, dan pemasaran online.',
  ],
  [
    4,
    'Giwangan',
    'Posyandu Lansia Terpadu',
    'Sosial',
    'terverifikasi',
    97,
    45,
    'Pemeriksaan kesehatan rutin dan senam lansia setiap bulan.',
  ],
  [
    5,
    'Giwangan',
    'Normalisasi Drainase Jalan Pramuka',
    'Infrastruktur',
    'menunggu',
    0,
    120,
    'Saluran tersumbat sehingga jalan tergenang setiap hujan deras.',
  ],
  [
    6,
    'Giwangan',
    'Bantuan Alat Produksi Batik Kampung',
    'Ekonomi',
    'menunggu',
    0,
    75,
    'Kelompok pembatik butuh kompor, canting, dan alat cap.',
  ],
  [
    7,
    'Giwangan',
    'Perbaikan Jembatan Penghubung',
    'Infrastruktur',
    'menunggu',
    0,
    90,
    'Jembatan kayu lapuk, dilewati anak sekolah setiap hari.',
  ],
  [
    8,
    'Giwangan',
    'Pembuatan Bank Sampah',
    'Sosial',
    'menunggu',
    0,
    40,
    'Pengelolaan sampah organik dan anorganik berbasis warga.',
    1,
  ],
  [
    9,
    'Giwangan',
    'Perbaikan Jalan Gang Kenari',
    'Infrastruktur',
    'terverifikasi',
    54,
    65,
    'Jalan berlubang dan sering membuat pengendara motor jatuh.',
    1,
  ],
  [
    10,
    'Giwangan',
    'Taman Bermain Anak di Lahan Kosong',
    'Sosial',
    'ditolak',
    0,
    50,
    'Ruang bermain anak di lahan kosong dekat balai warga.',
    1,
    'Lahan berstatus milik pribadi, bukan aset kelurahan.',
  ],
  [11, 'Pandeyan', 'Revitalisasi Jalan Lingkungan', 'Infrastruktur', 'terverifikasi', 189, 320],
  [12, 'Pandeyan', 'Pasar Kuliner Malam Pandeyan', 'Ekonomi', 'terverifikasi', 131, 210],
  [13, 'Pandeyan', 'Bantuan Gerobak PKL Pandeyan', 'Ekonomi', 'menunggu', 0, 55],
  [14, 'Sorosutan', 'Gorong-gorong Jalan Sorosutan', 'Infrastruktur', 'terverifikasi', 176, 275],
  [15, 'Sorosutan', 'Beasiswa Anak Keluarga Prasejahtera', 'Sosial', 'terverifikasi', 154, 180],
  [16, 'Warungboto', 'Penataan Kawasan Gua Pengantin', 'Ekonomi', 'terverifikasi', 201, 600],
  [17, 'Warungboto', 'Perbaikan Turap Kali Gajah Wong', 'Infrastruktur', 'terverifikasi', 158, 390],
  [18, 'Mujamuju', 'Pemasangan CCTV Lingkungan', 'Infrastruktur', 'terverifikasi', 122, 95],
  [19, 'Mujamuju', 'Pelatihan Kerajinan Kulit', 'Ekonomi', 'terverifikasi', 109, 70],
  [
    20,
    'Semaki',
    'Perbaikan Trotoar Jalan Kusumanegara',
    'Infrastruktur',
    'terverifikasi',
    183,
    520,
  ],
  [21, 'Semaki', 'Layanan Kesehatan Keliling Lansia', 'Sosial', 'terverifikasi', 117, 55],
  [22, 'Tahunan', 'Perbaikan Jalan Menuju Makam', 'Infrastruktur', 'terverifikasi', 141, 230],
  [23, 'Tahunan', 'Pelatihan Pemasaran Digital UMKM', 'Ekonomi', 'terverifikasi', 126, 50],
  [24, 'Tahunan', 'Pengerukan Selokan Tahunan', 'Infrastruktur', 'revisi', 0, 80],
].map((a) => ({
  id: a[0],
  kel: a[1],
  t: a[2],
  kat: a[3],
  st: a[4],
  v: a[5],
  pagu: a[6],
  d: a[7] || D,
  mine: !!a[8],
  note: a[9] || '',
  vn: [],
  age: a[4] == 'menunggu' ? ((a[0] * 2) % 6) + 1 : 0,
}));
const N = [
  {
    t: '09.12',
    ch: 'WhatsApp',
    m: 'Usulan “Perbaikan Jalan Gang Kenari” telah diverifikasi dan masuk tahap voting.',
  },
  {
    t: '08.40',
    ch: 'WhatsApp',
    m: 'Usulan “Taman Bermain Anak di Lahan Kosong” ditolak: Lahan berstatus milik pribadi, bukan aset kelurahan.',
  },
  {
    t: '08.05',
    ch: 'Email',
    m: 'Usulan “Pembuatan Bank Sampah” diterima dan menunggu verifikasi Kelurahan Giwangan.',
  },
];
const LOG = [];
const hv = (p) => p.vn.includes(S.nik);
const g = (id) => P.find((p) => p.id == id);
const rank = () => P.filter((p) => p.st == 'terverifikasi').sort((a, b) => b.v - a.v);
const ntf = (m, ch = 'WhatsApp') =>
  N.unshift({
    t: new Date()
      .toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      .replace(':', '.'),
    ch,
    m,
  });
const VER = [];
