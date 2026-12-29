// Titik integrasi: ganti sesuai route aplikasi utama.
export const LIST_URL = '/kontrak';

export const JENIS_OPTIONS = [
  { value: 'barang', label: 'Pengadaan Barang' },
  { value: 'jasa', label: 'Pengadaan Jasa' },
  { value: 'barang_jasa', label: 'Pengadaan Barang dan Jasa' },
];

export const TIPE_OPTIONS = [
  { value: 'spbl', label: 'SPBL (Surat Pesanan Barang Langsung)' },
  { value: 'spk', label: 'SPK (Surat Perintah Kerja)' },
  { value: 'perjanjian', label: 'Perjanjian' },
];

export const PENGAWAS_OPTIONS = [
  { value: 'asman_pemeliharaan', label: 'Asisten Manajer Pemeliharaan' },
  { value: 'spv_jaringan', label: 'Supervisor Infrastruktur Jaringan' },
  { value: 'spv_sipil', label: 'Supervisor Sipil & Bangunan' },
  { value: 'koordinator_lapangan', label: 'Koordinator Pengawas Lapangan' },
  { value: 'manajer_operasional', label: 'Manajer Operasional Wilayah' },
];

// Konfigurasi dua tabel item. showFor = jenis kontrak yang memunculkan tabel.
export const GROUPS = {
  material: {
    label: 'Material',
    title: 'Inputan Material',
    desc: 'Muncul otomatis untuk jenis kontrak pengadaan barang.',
    icon: 'inventory_2',
    addLabel: 'Tambah Material',
    nameHeader: 'Nama Barang',
    namePlaceholder: 'Nama barang',
    unitPlaceholder: 'Unit/Set',
    removeLabel: 'Hapus baris material',
    showFor: ['barang'],
  },
  jasa: {
    label: 'Jasa',
    title: 'Inputan Form Jasa',
    desc: 'Muncul otomatis untuk jenis kontrak pengadaan jasa.',
    icon: 'engineering',
    addLabel: 'Tambah Jasa',
    nameHeader: 'Nama Jasa',
    namePlaceholder: 'Nama jasa',
    unitPlaceholder: 'Paket/Hari',
    removeLabel: 'Hapus baris jasa',
    showFor: ['jasa'],
  },
  gabungan: {
    label: 'Barang dan Jasa',
    title: 'Inputan Barang dan Jasa',
    desc: 'Muncul otomatis untuk jenis kontrak pengadaan barang dan jasa.',
    icon: 'inventory',
    addLabel: 'Tambah Item',
    nameHeader: 'Nama Material / Jasa',
    namePlaceholder: 'Nama material / jasa',
    unitPlaceholder: 'Unit/Paket',
    removeLabel: 'Hapus baris item',
    showFor: ['barang_jasa'],
    withType: true,
  }
};
export const GROUP_KEYS = Object.keys(GROUPS);

export const JENIS_ITEM_OPTIONS = [
  { value: 'barang', label: 'Material' },
  { value: 'jasa', label: 'Jasa' },
]

export const SATUAN_OPTIONS = [
  'Buah', 'Bungkus', 'Botol',  
  'Dus', 'Ekor', 'Galon', 'Gram',
  'Ikat', 'Karton', 'Kaleng', 'Kilogram', 'Kotak',
  'Liter', 'Lusin', 'Pak', 'Paket', 'Pasang', 'Porsi', 'Potong', 
  'Rol', 'Sachet','Sak', 'Set', 'Sisir', 'Unit'
]

export const INITIAL_FORM = {
  jenis: '',
  tipe: '',
  nama: '',
  nomor: '',
  tanggal: '',
  tanggalEfektif: '',
  tanggalSelesai: '',
  vendor: '',
  direksi: '',
  pengawas: '',
};

// Field wajib, urut sesuai tampilan: [key, pesan error, id elemen]
export const REQUIRED_FIELDS = [
  ['jenis', 'Jenis kontrak wajib dipilih.', 'jenis-kontrak'],
  ['tipe', 'Tipe kontrak wajib dipilih.', 'tipe-kontrak'],
  ['nama', 'Nama kontrak wajib diisi.', 'nama-kontrak'],
  ['nomor', 'Nomor kontrak wajib diisi.', 'nomor-kontrak'],
  ['tanggal', 'Tanggal kontrak wajib diisi.', 'tanggal-kontrak'],
  ['tanggalEfektif', 'Tanggal efektif wajib diisi.', 'tanggal-efektif'],
  ['tanggalSelesai', 'Tanggal selesai wajib diisi.', 'tanggal-selesai'],
  ['vendor', 'Vendor wajib diisi.', 'vendor'],
  ['direksi', 'Direksi pekerjaan wajib diisi.', 'direksi-pekerjaan'],
  ['pengawas', 'Pengawas pekerjaan wajib dipilih.', 'pengawas-pekerjaan'],
];
