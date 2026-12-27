import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { GROUPS, GROUP_KEYS, INITIAL_FORM } from '../lib/constants.js';
import { formatRupiah, todayISO } from '../lib/format.js';
import { isBlank, lineTotal, makeInitialItems, makeItem, sumItems } from '../lib/items.js';
import { isGroupActive, validateInfo, validateItems } from '../lib/validate.js';

const NO_ERRORS = { fields: {}, rows: {}, sections: {} };

// ?jenis=barang | jasa | barang_jasa menentukan pilihan awal Jenis Kontrak.
const initialJenis = () => {
  const q = new URLSearchParams(window.location.search).get('jenis');
  return ['barang', 'jasa', 'barang_jasa'].includes(q) ? q : INITIAL_FORM.jenis;
};
const makeInitialForm = () => ({ ...INITIAL_FORM, jenis: initialJenis(), tanggal: todayISO() });

const omit = (obj, key) => {
  if (!(key in obj)) return obj;
  const { [key]: _removed, ...rest } = obj;
  return rest;
};

export function useContractForm() {
  const [form, setForm] = useState(makeInitialForm);
  const [items, setItems] = useState(makeInitialItems);
  const [errors, setErrors] = useState(NO_ERRORS);
  const [banner, setBanner] = useState(null); // { type: 'success' | 'error', text }
  const [driveFile, setDriveFile] = useState(null); // { id, name, url } hasil upload

  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Banner milik satu halaman, hilang saat pindah halaman.
  useEffect(() => setBanner(null), [pathname]);

  // ----- Turunan -----
  const activeGroups = useMemo(() => GROUP_KEYS.filter((g) => isGroupActive(g, form.jenis)), [form.jenis]);
  const subtotals = useMemo(
    () => Object.fromEntries(GROUP_KEYS.map((g) => [g, sumItems(items[g])])),
    [items],
  );
  const itemCounts = useMemo(
    () => Object.fromEntries(GROUP_KEYS.map((g) => [g, items[g].filter((i) => !isBlank(i)).length])),
    [items],
  );
  const grandTotal = activeGroups.reduce((sum, g) => sum + subtotals[g], 0);

  // ----- Aksi field -----
  const setField = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({
      ...e,
      fields: omit(e.fields, name),
      sections: name === 'jenis' ? {} : e.sections,
    }));
  };

  // ----- Aksi item -----
  const addItem = (group) => setItems((s) => ({ ...s, [group]: [...s[group], makeItem()] }));

  const updateItem = (group, id, key, value) => {
    setItems((s) => ({ ...s, [group]: s[group].map((i) => (i.id === id ? { ...i, [key]: value } : i)) }));
    setErrors((e) => {
      const row = e.rows[id];
      if (!row || !row[key]) return e;
      return { ...e, rows: { ...e.rows, [id]: { ...row, [key]: false } } };
    });
  };

  // Baris terakhir tidak dihapus, hanya dikosongkan.
  const removeItem = (group, id) => {
    setItems((s) => {
      const list = s[group];
      if (list.length > 1) return { ...s, [group]: list.filter((i) => i.id !== id) };
      return { ...s, [group]: list.map((i) => (i.id === id ? { ...i, nama: '', satuan: '', volume: '0', harga: '0' } : i)) };
    });
    setErrors((e) => ({ ...e, rows: omit(e.rows, id) }));
  };

  // ----- Payload -----
  const buildPayload = () => ({
    status: 'draft',
    jenis_kontrak: form.jenis,
    tipe_kontrak: form.tipe,
    nama_kontrak: form.nama.trim(),
    nomor_kontrak: form.nomor.trim(),
    tanggal_kontrak: form.tanggal,
    tanggal_efektif: form.tanggalEfektif,
    tanggal_selesai: form.tanggalSelesai,
    vendor: form.vendor.trim(),
    direksi_pekerjaan: form.direksi.trim(),
    pengawas_pekerjaan: form.pengawas,
    items: Object.fromEntries(
      activeGroups.map((g) => [
        g,
        items[g].filter((i) => !isBlank(i)).map((i) => ({
          ...(GROUPS[g].withType && { jenis_item: i.jenis }),
          nama: i.nama.trim(),
          satuan: i.satuan.trim(),
          volume: Number(i.volume),
          harga_satuan: Number(i.harga),
          harga_jumlah: lineTotal(i),
        })),
      ]),
    ),
    total_nilai: grandTotal,
  });

  // ----- Navigasi antar halaman -----
  // Menerapkan hasil validasi satu halaman. true bila lolos.
  const check = (result) => {
    if (result.ok) {
      setErrors(NO_ERRORS);
      setBanner(null);
      return true;
    }
    setErrors({ fields: result.fields, rows: result.rows, sections: result.sections });
    setBanner({ type: 'error', text: `Form belum lengkap: ${result.problems.length} masalah. ${result.problems[0]}` });
    requestAnimationFrame(() => {
      const el = result.focusId && document.getElementById(result.focusId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus({ preventScroll: true });
      }
    });
    return false;
  };

  const nextFromInfo = (e) => {
    e.preventDefault();
    if (check(validateInfo(form))) navigate('/item');
  };

  const nextFromItems = (e) => {
    e.preventDefault();
    if (check(validateItems(form, items, grandTotal))) navigate('/upload');
  };

  // Simpan akhir (halaman 3): dokumen wajib sudah terupload ke Drive.
  const finish = () => {
    if (!driveFile) {
      setBanner({ type: 'error', text: 'Upload dokumen kontrak ke Google Drive terlebih dahulu.' });
      return;
    }
    const payload = {
      ...buildPayload(),
      dokumen: { drive_file_id: driveFile.id, nama_file: driveFile.name, url: driveFile.url },
    };
    // Titik integrasi backend: ganti dengan fetch('/api/kontrak', { method: 'POST', ... }).
    document.dispatchEvent(new CustomEvent('kontrak:save', { detail: payload }));
    console.log('kontrak:save', payload);
    setBanner({
      type: 'success',
      text: `Kontrak "${payload.nama_kontrak}" (${payload.nomor_kontrak}) dengan total ${formatRupiah(payload.total_nilai)} siap disimpan sebagai draft.`,
    });
  };

  const reset = () => {
    setForm(makeInitialForm());
    setItems(makeInitialItems());
    setErrors(NO_ERRORS);
    setBanner(null);
    setDriveFile(null);
    navigate('/');
  };

  return {
    form, items, errors, banner, driveFile, setDriveFile,
    activeGroups, subtotals, itemCounts, grandTotal,
    setField, addItem, updateItem, removeItem,
    nextFromInfo, nextFromItems, finish, reset, closeBanner: () => setBanner(null),
  };
}