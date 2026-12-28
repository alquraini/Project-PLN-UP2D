# Form Input Kontrak

Form input kontrak pengadaan (barang, jasa, atau barang dan jasa) berbasis **React 18 + Vite 6 + Tailwind CSS v4**.
Dibuat dari PRD "Form Input Kontrak Pengadaan". Form dibagi menjadi 3 halaman, dokumen kontrak diunggah ke Google Drive lewat backend.

> Status: frontend selesai. Penyimpanan kontrak ke database dan endpoint upload Google Drive masih harus disediakan backend.

## Menjalankan

Butuh Node.js 18 atau lebih baru (`node -v`).

```bash
npm install
cp .env.example .env     # Windows PowerShell: Copy-Item .env.example .env
npm run dev              # http://localhost:5173
npm run build            # hasil build ke folder dist/
npm run preview          # coba hasil build
```

Di PowerShell versi lama, jalankan satu perintah per baris (operator `&&` tidak didukung).
Setiap mengubah `.env`, restart `npm run dev`.

Pilihan awal **Jenis Kontrak** bisa diatur lewat URL halaman 1:

| URL | Hasil |
|---|---|
| `/?jenis=barang` | Halaman 2 menampilkan tabel Material |
| `/?jenis=jasa` | Halaman 2 menampilkan tabel Jasa |
| `/?jenis=barang_jasa` | Halaman 2 menampilkan satu tabel gabungan (kolom Jenis per baris) |

## Alur 3 halaman

| Halaman | URL | Isi |
|---|---|---|
| 1 | `/` | Informasi utama kontrak (jenis, tipe, nama, nomor, tiga tanggal) dan pihak pelaksana (vendor, direksi, pengawas) |
| 2 | `/item` | Tabel rincian item sesuai jenis kontrak, subtotal, dan total nilai |
| 3 | `/upload` | Pilih file dari komputer, upload ke Google Drive, ringkasan kontrak, lalu Simpan |

- Tiap halaman divalidasi sendiri. Tombol **Lanjut** tertahan bila ada isian yang salah.
- Membuka `/item` atau `/upload` langsung lewat URL sebelum halaman sebelumnya valid akan dialihkan balik (`RequireStep`).
- Data tersimpan di satu context, jadi tidak hilang saat menekan **Kembali** atau **Lanjut**.
- Data hanya ada di memori. Refresh halaman mengosongkan isian dan kembali ke halaman 1.
- Stepper di atas halaman menunjukkan posisi. Langkah yang sudah dilewati bisa diklik untuk kembali.

## Fitur

- Tabel item mengikuti Jenis Kontrak: Material (barang), Jasa, atau satu tabel gabungan dengan kolom Jenis per baris dan rincian subtotal Barang dan Jasa.
- Tambah dan hapus baris item. Baris terakhir tidak dihapus, hanya dikosongkan.
- Volume boleh desimal. Harga jumlah, subtotal, dan total kontrak dihitung otomatis.
- Tiga tanggal: Tanggal Kontrak (default hari ini, bisa diubah), Tanggal Efektif, dan Tanggal Selesai. Tanggal selesai tidak boleh sebelum tanggal efektif.
- Validasi per halaman dengan pesan error di bawah field, di bawah tabel, dan di banner atas. Error hilang saat field diedit.
- Upload dokumen dengan pilih file atau tarik-lepas, validasi format dan ukuran, progress, tombol batal, dan ganti file.
- Reset Form (halaman 1) mengembalikan semua isian dan kembali ke halaman 1.

## Upload ke Google Drive

### Cara kerja

```
Pilih file di komputer
   -> validateFile()   cek format dan ukuran di browser
   -> uploadToDrive()  POST multipart ke backend (UPLOAD_URL), progress ditampilkan
   -> backend meneruskan file ke Google Drive
   -> backend membalas { id, name, webViewLink }
   -> disimpan di state (driveFile), tampil link "Terupload ke Google Drive"
   -> Simpan Kontrak: payload memuat dokumen { drive_file_id, nama_file, url }
```

Browser tidak mengunggah langsung ke Google. Kredensial Google tidak boleh ada di kode frontend, jadi file dikirim ke backend dan backend yang menyimpannya ke Drive.

### Kode yang terkait

| File | Peran |
|---|---|
| `src/lib/driveUpload.js` | Seluruh logika upload: `validateFile` (format, ukuran), `uploadToDrive` (kirim ke backend dengan progress dan pembatalan), mode simulasi, dan konstanta `UPLOAD_URL`, `MAX_SIZE_MB`, `ACCEPT` |
| `src/pages/UploadPage.jsx` | Tampilan halaman 3: area tarik-lepas, daftar file terpilih, progress, status terupload, ringkasan kontrak, tombol Simpan |
| `src/hooks/useContractForm.js` | Menyimpan hasil upload di `driveFile`. Fungsi `finish` menolak Simpan bila `driveFile` kosong dan menambahkan `dokumen` ke payload |
| `src/lib/format.js` | `formatSize` untuk menampilkan ukuran file |
| `.env.example` | Contoh variabel lingkungan untuk upload |

### Konfigurasi (`.env`)

| Variabel | Fungsi | Contoh |
|---|---|---|
| `VITE_UPLOAD_URL` | Alamat endpoint upload di backend | `/api/upload` |
| `VITE_UPLOAD_MOCK` | `true` = upload disimulasikan tanpa backend, link mengarah ke `drive.google.com`. Ubah ke `false` bila backend sudah siap | `true` |

Semua variabel frontend harus berawalan `VITE_`, dan nilainya terlihat oleh siapa pun yang membuka aplikasi. Jangan simpan kunci atau kredensial Google di `.env` frontend.

### Kontrak endpoint backend

Frontend mengharapkan endpoint berikut. Ini bagian yang harus dibuat backend.

- **Request:** `POST {VITE_UPLOAD_URL}`, `multipart/form-data`
  - `file`: file yang diunggah
  - `nomor_kontrak` dan `nama_kontrak`: metadata tambahan (boleh dipakai untuk penamaan file atau subfolder)
- **Respons sukses:** status 2xx dengan JSON
  ```json
  { "id": "1AbC...", "name": "kontrak.pdf", "webViewLink": "https://drive.google.com/file/d/1AbC.../view" }
  ```
- **Respons gagal:** status selain 2xx. Frontend menampilkan "Upload gagal (status ...)".

Contoh implementasi Node/Express dengan `googleapis` dan `multer`:

```js
import { google } from 'googleapis';
import multer from 'multer';
import { Readable } from 'stream';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });
const auth = new google.auth.GoogleAuth({
  keyFile: 'service-account.json',
  scopes: ['https://www.googleapis.com/auth/drive'],
});
const drive = google.drive({ version: 'v3', auth });

app.post('/api/upload', upload.single('file'), async (req, res) => {
  const { data } = await drive.files.create({
    requestBody: { name: req.file.originalname, parents: [process.env.DRIVE_FOLDER_ID] },
    media: { mimeType: req.file.mimetype, body: Readable.from(req.file.buffer) },
    fields: 'id,name,webViewLink',
    supportsAllDrives: true,
  });
  res.json(data);
});
```

Catatan untuk backend:
- Folder tujuan Drive harus dibagikan ke email service account.
- File yang dibuat service account memakai kuota akun itu. Lebih aman memakai folder di Shared Drive, atau login OAuth dengan akun Google yang tertaut.
- Validasi ulang format dan ukuran file di backend. Validasi di browser hanya kemudahan pengguna, bukan pengaman.
- Contoh di atas belum diuji terhadap Google Drive asli.

### Menyambungkan frontend ke backend saat pengembangan

Tambahkan proxy di `vite.config.js` supaya `/api` diteruskan ke backend dan tidak terkena masalah CORS:

```js
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy: { '/api': 'http://localhost:3000' } }, // ganti port backend
});
```

Lalu atur `VITE_UPLOAD_MOCK=false` di `.env` dan restart `npm run dev`.

### Batasan upload

| Aturan | Nilai | Lokasi mengubah |
|---|---|---|
| Format yang diterima | PDF, DOC, DOCX, JPG, JPEG, PNG | `ACCEPT` di `src/lib/driveUpload.js` |
| Ukuran maksimal | 10 MB | `MAX_SIZE_MB` di `src/lib/driveUpload.js` (ubah juga batas di backend) |
| Satu file per kontrak | Memilih file baru mengganti hasil upload sebelumnya | `pick` di `src/pages/UploadPage.jsx` |
| Upload wajib sebelum Simpan | Simpan ditolak bila belum terupload | `finish` di `src/hooks/useContractForm.js` |

Untuk menjadikan dokumen opsional, hapus blok `if (!driveFile) { ... }` di fungsi `finish`.

### Masalah umum

| Gejala | Penyebab | Solusi |
|---|---|---|
| "Tidak bisa terhubung ke server upload" | Backend belum jalan, URL salah, atau proxy belum diatur | Cek `VITE_UPLOAD_URL`, jalankan backend, tambahkan proxy |
| "Upload gagal (status 404)" | Endpoint belum ada di backend | Buat `POST /api/upload` sesuai kontrak di atas |
| "Upload gagal (status 413)" | Batas ukuran di server lebih kecil dari 10 MB | Naikkan batas di server |
| "Respons server tidak valid." | Backend tidak membalas JSON | Balas `{ id, name, webViewLink }` |
| Upload langsung sukses tapi link ke beranda Drive | `VITE_UPLOAD_MOCK=true` | Ubah ke `false`, lalu restart dev server |
| Perubahan `.env` tidak berpengaruh | Dev server belum direstart | Hentikan lalu jalankan ulang `npm run dev` |

## Struktur folder

```
kontrak-form/
├── index.html
├── package.json
├── vite.config.js
├── .env.example
├── README.md
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── context/
    │   └── ContractFormContext.jsx
    ├── pages/
    │   ├── InfoPage.jsx
    │   ├── ItemsPage.jsx
    │   └── UploadPage.jsx
    ├── components/
    │   ├── Banner.jsx
    │   ├── ContractInfoSection.jsx
    │   ├── Field.jsx
    │   ├── Icon.jsx
    │   ├── ItemsSection.jsx
    │   ├── PageHeader.jsx
    │   ├── PartiesSection.jsx
    │   ├── RequireStep.jsx
    │   ├── StepActions.jsx
    │   ├── Stepper.jsx
    │   └── TotalSummary.jsx
    ├── hooks/
    │   └── useContractForm.js
    ├── lib/
    │   ├── constants.js
    │   ├── driveUpload.js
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
| `vite.config.js` | Konfigurasi Vite: plugin React dan Tailwind v4, serta proxy `/api` bila dipakai. |
| `.env.example` | Contoh variabel lingkungan upload. Salin menjadi `.env`. |

### `src/`

| File | Fungsi |
|---|---|
| `main.jsx` | Titik masuk. Membungkus aplikasi dengan `BrowserRouter` dan `ContractFormProvider`, lalu memasang `<App />`. |
| `App.jsx` | Kerangka halaman: header, stepper, dan definisi rute `/`, `/item`, `/upload`. Rute 2 dan 3 dijaga `RequireStep`. |

### `src/context/`

| File | Fungsi |
|---|---|
| `ContractFormContext.jsx` | Menyediakan state form ke semua halaman lewat `useContract()`, sehingga data tetap ada saat pindah halaman. |

### `src/pages/`

| File | Fungsi |
|---|---|
| `InfoPage.jsx` | Halaman 1: informasi utama kontrak dan pihak pelaksana. Tombol Reset Form dan Lanjut. |
| `ItemsPage.jsx` | Halaman 2: tabel item sesuai jenis kontrak, total nilai. Tombol Kembali dan Lanjut. |
| `UploadPage.jsx` | Halaman 3: upload dokumen ke Google Drive, ringkasan kontrak, tombol Kembali dan Simpan Kontrak. |

### `src/components/`

| File | Fungsi |
|---|---|
| `PageHeader.jsx` | Header atas: tombol kembali ke daftar kontrak dan judul "Input Kontrak Baru". |
| `Stepper.jsx` | Penanda 3 langkah. Langkah yang sudah dilewati bisa diklik. |
| `RequireStep.jsx` | Penjaga rute: mengalihkan ke halaman sebelumnya bila belum valid. |
| `StepActions.jsx` | Tombol bawah tiap halaman: Kembali atau Reset di kiri, aksi lanjut di kanan. |
| `ContractInfoSection.jsx` | Kartu "Informasi Utama Kontrak": jenis, tipe, nama, nomor, dan tiga tanggal. |
| `PartiesSection.jsx` | Kartu "Pihak Pelaksana & Pengawasan": vendor, direksi, pengawas. |
| `ItemsSection.jsx` | Satu tabel item (dipakai untuk Material, Jasa, dan Gabungan; Gabungan menambah kolom Jenis). |
| `TotalSummary.jsx` | Kartu total nilai kontrak. |
| `Banner.jsx` | Banner sukses (hijau) dan error (merah). |
| `Field.jsx` | Komponen form dasar: `Field` (label, hint, error), `Input` (ikon opsional), `Select` (placeholder). |
| `Icon.jsx` | Pembungkus ikon Material Symbols. |

### `src/hooks/`

| File | Fungsi |
|---|---|
| `useContractForm.js` | Pusat logika. Menyimpan state form, item, error, banner, dan hasil upload (`driveFile`). Menghitung subtotal dan total. Menyediakan aksi `setField`, `addItem`, `updateItem`, `removeItem`, `nextFromInfo`, `nextFromItems`, `finish`, dan `reset`. Menyusun payload dan memicu event `kontrak:save`. |

### `src/lib/`

| File | Fungsi |
|---|---|
| `constants.js` | Data konfigurasi: `LIST_URL`, pilihan dropdown, konfigurasi tiga tabel (`GROUPS`: material, jasa, gabungan), nilai awal form, dan daftar field wajib beserta pesan errornya. |
| `items.js` | Fungsi item: `makeItem`, `makeInitialItems`, `lineTotal`, `sumItems`, `isBlank`, `toNum`. |
| `validate.js` | `validateInfo` (halaman 1, termasuk aturan urutan tanggal) dan `validateItems` (halaman 2). |
| `driveUpload.js` | Validasi file dan pengiriman file ke backend untuk diteruskan ke Google Drive. |
| `format.js` | `formatRupiah`, `formatSize`, dan `todayISO` (tanggal lokal, bukan UTC). |

### `src/styles/`

| File | Fungsi |
|---|---|
| `index.css` | Pintu masuk CSS: Tailwind, plugin forms, dan tiga file di bawah. |
| `tokens.css` | Design token di `@theme`: warna, font, ukuran teks, radius. Nama token otomatis jadi utility, misalnya `--color-primary` menjadi `bg-primary`. |
| `base.css` | Gaya dasar: warna latar body, aturan `[hidden]`, pengaturan ikon Material. |
| `components.css` | Class komponen berulang: `.card`, `.field-*`, `.input`, `.btn-*`, `.data-table`, `.banner-*`, `.step-*`, `.dropzone`. |

## Alur data

```
Halaman 1  -> setField                       -> validateInfo()  -> Lanjut -> /item
Halaman 2  -> addItem/updateItem/removeItem  -> validateItems() -> Lanjut -> /upload
Halaman 3  -> pilih file -> validateFile() -> uploadToDrive() -> driveFile
           -> Simpan Kontrak -> finish() -> payload + event "kontrak:save"
```

## Payload saat Simpan

Payload dicetak di console browser (F12, tab Console) dan dikirim lewat event `kontrak:save`.

```json
{
  "status": "draft",
  "jenis_kontrak": "barang_jasa",
  "tipe_kontrak": "spk",
  "nama_kontrak": "...",
  "nomor_kontrak": "...",
  "tanggal_kontrak": "2026-12-18",
  "tanggal_efektif": "2026-12-20",
  "tanggal_selesai": "2027-03-20",
  "vendor": "...",
  "direksi_pekerjaan": "...",
  "pengawas_pekerjaan": "asman_pemeliharaan",
  "items": {
    "gabungan": [
      { "jenis_item": "barang", "nama": "...", "satuan": "Unit", "volume": 4, "harga_satuan": 4500000, "harga_jumlah": 18000000 },
      { "jenis_item": "jasa", "nama": "...", "satuan": "Titik", "volume": 24, "harga_satuan": 350000, "harga_jumlah": 8400000 }
    ]
  },
  "total_nilai": 26400000,
  "dokumen": {
    "drive_file_id": "1AbC...",
    "nama_file": "kontrak.pdf",
    "url": "https://drive.google.com/file/d/1AbC.../view"
  }
}
```

Kunci `items` hanya berisi tabel yang aktif sesuai Jenis Kontrak: `material`, `jasa`, atau `gabungan`.
Pada `gabungan`, tiap item punya tambahan `jenis_item` (`barang` atau `jasa`).

## Panduan mengubah

| Yang ingin diubah | Lokasi |
|---|---|
| Isi dropdown Jenis, Tipe, Pengawas | `src/lib/constants.js` (`JENIS_OPTIONS`, `TIPE_OPTIONS`, `PENGAWAS_OPTIONS`) |
| Nilai awal field form | `src/lib/constants.js` (`INITIAL_FORM`) |
| Tanggal kontrak otomatis hari ini | `makeInitialForm` di `src/hooks/useContractForm.js` |
| Isi awal tabel item | `src/lib/items.js` (`makeInitialItems`) |
| Placeholder, label, ikon field | `ContractInfoSection.jsx` dan `PartiesSection.jsx` |
| Pesan error field wajib | `src/lib/constants.js` (`REQUIRED_FIELDS`) |
| Aturan validasi halaman 1 | `validateInfo` di `src/lib/validate.js` |
| Aturan validasi item | `validateItems` di `src/lib/validate.js` |
| Judul, deskripsi, label tombol tiap tabel | `src/lib/constants.js` (`GROUPS`) |
| Format dan ukuran file upload | `src/lib/driveUpload.js` |
| Alamat endpoint upload | `VITE_UPLOAD_URL` di `.env` |
| Langkah di stepper | `STEPS` di `src/components/Stepper.jsx` |
| Teks banner sukses dan error | `src/hooks/useContractForm.js` (`check` dan `finish`) |
| Warna, font, ukuran teks, radius | `src/styles/tokens.css` |
| Tampilan label, input, tombol, kartu | `src/styles/components.css` |
| URL halaman daftar kontrak | `src/lib/constants.js` (`LIST_URL`) |

Jangan mengubah `value` di `JENIS_OPTIONS` (`barang`, `jasa`, `barang_jasa`). Nilai itu dipakai oleh `showFor` di `GROUPS` dan oleh parameter `?jenis=` di URL.

## Integrasi backend untuk menyimpan kontrak

Di `src/hooks/useContractForm.js`, fungsi `finish`, cari komentar "Titik integrasi backend" dan ganti dengan:

```js
const res = await fetch('/api/kontrak', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload),
});
```

Ubah `finish` menjadi `async`, lalu tampilkan banner sukses hanya bila `res.ok`.

## Deployment

Aplikasi memakai `BrowserRouter`. Di hosting statis, server harus mengarahkan semua path ke `index.html`, kalau tidak `/item` dan `/upload` akan 404 saat di-refresh.

## Belum dikerjakan (butuh backend)

- Endpoint upload ke Google Drive (`POST /api/upload`).
- Endpoint penyimpanan kontrak dan penyimpanan ke database.
- Dropdown Vendor dan Direksi dari master data.
- Pemeriksaan nomor kontrak unik.