import { formatRupiah } from '../lib/format.js';

export default function TotalSummary({ total }) {
  return (
    <article className="card card-items">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h3 className="font-headline text-title-md text-on-surface">Total Nilai Kontrak</h3>
          <p className="card-desc">Akumulasi otomatis dari rincian item aktif sesuai jenis kontrak.</p>
        </div>
        <span className="font-headline text-headline-md text-primary tabular-nums">{formatRupiah(total)}</span>
      </div>
    </article>
  );
}