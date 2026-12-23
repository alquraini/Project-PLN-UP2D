export function formatRupiah(amount) {
  const n = Number.isFinite(amount) ? Math.round(amount) : 0;
  return 'Rp ' + n.toLocaleString('id-ID');
}

export function todayISO() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}