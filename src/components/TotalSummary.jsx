import { formatRupiah } from '../lib/format.js';
import Icon from './Icon.jsx';

export default function TotalSummary({ total, onReset }) {
  return (
    <article className="card card-items">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h3 className="font-headline text-title-md text-on-surface">Total Nilai Kontrak</h3>
          <p className="card-desc">Akumulasi otomatis dari rincian item aktif sesuai jenis kontrak.</p>
        </div>
        <span className="font-headline text-headline-md text-primary tabular-nums">{formatRupiah(total)}</span>
      </div>

      <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-outline-variant pt-4">
        <button type="button" className="btn btn-outline" onClick={onReset}>
          <span className="text-label-lg">Reset Form</span>
        </button>
        <button type="submit" className="btn btn-primary">
          <Icon name="save" />
          <span className="text-label-lg">Simpan Kontrak</span>
        </button>
      </footer>
    </article>
  );
}
