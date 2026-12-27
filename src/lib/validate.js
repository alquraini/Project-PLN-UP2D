import { GROUPS, GROUP_KEYS, REQUIRED_FIELDS } from './constants.js';
import { isBlank, toNum } from './items.js';

export const isGroupActive = (group, jenis) => GROUPS[group].showFor.includes(jenis);

/**
 * Mengembalikan { ok, fields, rows, sections, problems, focusId }.
 * fields:   { [key]: pesan }
 * rows:     { [itemId]: { nama, satuan, volume, harga } } -> true bila salah
 * sections: { [group]: pesan }
 */
export function validate(form, items, grandTotal) {
  const fields = {};
  const rows = {};
  const sections = {};
  const problems = [];
  let focusId = null;
  const focus = (id) => { focusId = focusId || id; };

  for (const [key, message, id] of REQUIRED_FIELDS) {
    if (!String(form[key]).trim()) {
      fields[key] = message;
      problems.push(message);
      focus(id);
    }
  }

  if (!fields.tanggalEfektif && !fields.tanggalSelesai && form.tanggalSelesai < form.tanggalEfektif) {
    fields.tanggalSelesai = 'Tanggal selesai tidak boleh sebelum tanggal efektif.';
    problems.push(fields.tanggalSelesai);
    focus('tanggal-selesai');
  }

  for (const group of GROUP_KEYS) {
    if (!isGroupActive(group, form.jenis)) continue;
    const label = GROUPS[group].label.toLowerCase();
    const filled = items[group].filter((item) => !isBlank(item));

    if (filled.length === 0) {
      sections[group] = `Isi minimal 1 item ${label}.`;
      problems.push(sections[group]);
      focus(`add-${group}-btn`);
      continue;
    }

    let invalid = false;
    for (const item of filled) {
      const bad = {
        nama: !item.nama.trim(),
        satuan: !item.satuan.trim(),
        volume: !(toNum(item.volume) > 0),
        harga: !(toNum(item.harga) > 0),
      };
      if (Object.values(bad).some(Boolean)) {
        rows[item.id] = bad;
        invalid = true;
        const firstBad = Object.keys(bad).find((k) => bad[k]);
        focus(`${group}-${item.id}-${firstBad}`);
      }
    }
    if (invalid) {
      sections[group] = `Item ${label}: nama, satuan, volume dan harga satuan wajib diisi (volume & harga > 0).`;
      problems.push(sections[group]);
    }
  }

  if (problems.length === 0 && grandTotal <= 0) {
    problems.push('Total nilai kontrak tidak boleh Rp 0.');
  }

  return { ok: problems.length === 0, fields, rows, sections, problems, focusId };
}
