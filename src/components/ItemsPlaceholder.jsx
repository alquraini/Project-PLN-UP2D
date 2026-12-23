import Icon from './Icon.jsx';

export default function ItemsPlaceholder() {
  return (
    <article className="card-empty">
      <Icon name="rule" size={28} className="text-on-surface-variant" />
      <h2 className="font-headline text-title-md text-on-surface">Rincian Item Kontrak Belum Ditampilkan</h2>
      <p className="max-w-prose text-body-md text-pretty text-on-surface-variant">
        Pilih <strong className="font-semibold text-on-surface">Jenis Kontrak</strong> di atas terlebih dahulu. Form
        barang atau jasa akan muncul otomatis sesuai pilihan.
      </p>
    </article>
  );
}
