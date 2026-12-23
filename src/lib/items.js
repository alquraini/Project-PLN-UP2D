let seq = 0;
const newId = () => `r${++seq}`;

// Nilai input disimpan sebagai string supaya kolom bisa dikosongkan saat mengetik.
export const makeItem = (values = {}) => ({
  id: newId(),
  jenis: 'barang',
  nama: '',
  satuan: '',
  volume: '1',
  harga: '0',
  ...values,
});

export const makeInitialItems = () => ({
  material: [makeItem()],
  jasa: [makeItem()],
  gabungan: [makeItem()],
});

export const toNum = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? Math.max(0, n) : 0;
};

export const lineTotal = (item) => toNum(item.volume) * toNum(item.harga);

// Baris dianggap kosong bila tanpa nama, satuan, dan harga. Volume diabaikan
// karena baris baru berisi 1 secara default.
export const isBlank = (item) => !item.nama.trim() && !item.satuan.trim() && toNum(item.harga) === 0;

export const sumItems = (list) => list.reduce((sum, item) => sum + lineTotal(item), 0);
