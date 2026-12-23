# Form Input Kontrak

## Struktur folder

```
kontrak-form/
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── components/
    │   ├── Banner.jsx
    │   ├── ContractInfoSection.jsx
    │   ├── Field.jsx
    │   ├── Icon.jsx
    │   ├── ItemsPlaceholder.jsx
    │   ├── ItemsSection.jsx
    │   ├── PageHeader.jsx
    │   ├── PartiesSection.jsx
    │   └── TotalSummary.jsx
    ├── hooks/
    │   └── useContractForm.js
    ├── lib/
    │   ├── constants.js
    │   ├── format.js
    │   ├── items.js
    │   └── validate.js
    └── styles/
        ├── index.css
        ├── tokens.css
        ├── base.css
        └── components.css
```

## Fungsi tiap file

### Root

| File | Fungsi |
|---|---|
| `index.html` | Halaman dasar. Memuat font (Red Hat Text, Instrument Sans, Spline Sans Mono) dan ikon Material Symbols dari Google Fonts, jadi butuh internet. |
| `package.json` | Daftar dependensi dan script `dev`, `build`, `preview`. |
| `vite.config.js` | Konfigurasi Vite: plugin React dan plugin Tailwind v4. |

### `src/`

| File | Fungsi |
|---|---|
| `main.jsx` | Titik masuk. Memasang `<App />` ke `#root` dan memuat CSS. |
| `App.jsx` | Merangkai halaman: header, banner, dua kartu isian, tabel item, dan ringkasan total. Semua state diambil dari `useContractForm`. |

### `src/components/`

| File | Fungsi |
|---|---|
| `PageHeader.jsx` | Header atas: tombol kembali, judul "Input Kontrak Baru", dan lencana "Draft Input". Tombol kembali memakai `history.back()`, atau ke `LIST_URL` bila tidak ada riwayat. |
| `ContractInfoSection.jsx` | Kartu "Informasi Utama Kontrak": Jenis Kontrak, Tipe Kontrak, Nama Kontrak, Nomor Kontrak, Tanggal Kontrak. |
| `PartiesSection.jsx` | Kartu "Pihak Pelaksana & Pengawasan": Vendor, Direksi Pekerjaan, Pengawas Pekerjaan. |
| `ItemsSection.jsx` | Satu tabel item (dipakai untuk Material dan Jasa). Berisi header kartu, tombol tambah, baris item, pesan error tabel, dan subtotal. |
| `ItemsPlaceholder.jsx` | Kartu "Rincian Item Kontrak Belum Ditampilkan", tampil selama Jenis Kontrak belum dipilih. |
| `TotalSummary.jsx` | Kartu total nilai kontrak beserta tombol Reset Form dan Simpan Kontrak. |
| `Banner.jsx` | Banner sukses (hijau) dan error (merah) di atas form. |
| `Field.jsx` | Komponen form dasar: `Field` (label, hint, pesan error), `Input` (dengan ikon opsional), dan `Select` (dengan placeholder). |
| `Icon.jsx` | Pembungkus ikon Material Symbols. |

### `src/hooks/`

| File | Fungsi |
|---|---|
| `useContractForm.js` | Pusat logika. Menyimpan state form, item, error, dan banner. Menghitung subtotal dan total. Menyediakan aksi `setField`, `addItem`, `updateItem`, `removeItem`, `submit`, dan `reset`. Menyusun payload saat Simpan dan memicu event `kontrak:save`. |

### `src/lib/`

| File | Fungsi |
|---|---|
| `constants.js` | Data konfigurasi: `LIST_URL`, pilihan dropdown (`JENIS_OPTIONS`, `TIPE_OPTIONS`, `PENGAWAS_OPTIONS`), konfigurasi tabel (`GROUPS`), nilai awal form (`INITIAL_FORM`), dan daftar field wajib beserta pesan errornya (`REQUIRED_FIELDS`). |
| `items.js` | Fungsi item: `makeItem` (membuat baris), `makeInitialItems` (isi awal tabel), `lineTotal`, `sumItems`, `isBlank`, `toNum`. |
| `validate.js` | Fungsi `validate` yang memeriksa form dan item, lalu mengembalikan daftar error, daftar masalah, dan id elemen yang harus difokuskan. |
| `format.js` | `formatRupiah`, misalnya `4500000` menjadi `Rp 4.500.000`. |

### `src/styles/`

| File | Fungsi |
|---|---|
| `index.css` | Pintu masuk CSS: memuat Tailwind, plugin forms, dan tiga file di bawah. |
| `tokens.css` | Design token di `@theme`: warna, font, ukuran teks, dan radius. Nama token otomatis jadi utility, misalnya `--color-primary` menjadi `bg-primary`. |
| `base.css` | Gaya dasar: warna latar body, aturan `[hidden]`, dan pengaturan ikon Material. |
| `components.css` | Class komponen berulang: `.card`, `.field-*`, `.input`, `.btn-*`, `.data-table`, `.banner-*`. |

## Alur kerja

```
Pengguna mengisi form
   -> Field.jsx -> setField / updateItem   (useContractForm.js)
   -> state berubah -> total dihitung ulang -> tampilan diperbarui

Klik "Simpan Kontrak"
   -> validate()                           (lib/validate.js)
   -> gagal:  tampil error + banner merah, fokus ke field bermasalah
   -> sukses: susun payload -> event "kontrak:save" -> banner hijau
```

## Panduan mengubah

| Yang ingin diubah | Lokasi |
|---|---|
| Isi dropdown Jenis, Tipe, Pengawas | `src/lib/constants.js` (`JENIS_OPTIONS`, `TIPE_OPTIONS`, `PENGAWAS_OPTIONS`) |
| Nilai awal field form | `src/lib/constants.js` (`INITIAL_FORM`) |
| Isi awal tabel material dan jasa | `src/lib/items.js` (`makeInitialItems`) |
| Placeholder, label, ikon field | `ContractInfoSection.jsx` dan `PartiesSection.jsx` |
| Pesan error field wajib | `src/lib/constants.js` (`REQUIRED_FIELDS`) |
| Aturan validasi item | `src/lib/validate.js` |
| Judul dan deskripsi tabel, label tombol tambah | `src/lib/constants.js` (`GROUPS`) |
| Teks banner sukses dan error | `src/hooks/useContractForm.js` (fungsi `submit`) |
| Warna, font, ukuran teks, radius | `src/styles/tokens.css` |
| Tampilan label, input, tombol, kartu | `src/styles/components.css` |
| URL halaman daftar kontrak | `src/lib/constants.js` (`LIST_URL`) |

Jangan mengubah `value` di `JENIS_OPTIONS` (`barang`, `jasa`, `barang_jasa`). Nilai itu dipakai oleh `showFor` di `GROUPS` dan oleh parameter `?jenis=` di URL.

## Integrasi backend

Di `src/hooks/useContractForm.js`, fungsi `submit`, cari komentar "Titik integrasi backend" dan ganti dengan:

```js
const res = await fetch('/api/kontrak', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload),
});
```

Ubah `submit` menjadi `async`, lalu tampilkan banner sukses hanya bila `res.ok`.

## Belum dikerjakan (butuh backend)

- Dropdown Vendor dan Direksi dari master data.
- Pemeriksaan nomor kontrak unik.
- Penyimpanan data ke database.