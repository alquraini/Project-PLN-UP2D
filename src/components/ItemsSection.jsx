import { GROUPS, JENIS_ITEM_OPTIONS, SATUAN_OPTIONS } from '../lib/constants.js';
import { formatRupiah } from '../lib/format.js';
import { lineTotal, sumItems } from '../lib/items.js';
import Icon from './Icon.jsx';

const COLUMNS = ['w-[34%]', 'w-[14%]', 'w-[12%]', 'w-[18%]', 'w-[18%]', 'w-[4%]'];

const COLUMNS_WITH_TYPE = ['w-[15%]', 'w-[25%]', 'w-[11%]', 'w-[10%]', 'w-[17%]', 'w-[18%]', 'w-[4%]'];

function ItemRow({ group, item, errors = {}, onChange, onRemove }) {
  const cfg = GROUPS[group];
  const idFor = (key) => `${group}-${item.id}-${key}`;
  const bind = (key) => ({
    id: idFor(key),
    value: item[key],
    'aria-invalid': errors[key] || undefined,
    onChange: (e) => onChange(item.id, key, e.target.value),
  });

  return (
    <tr>
      {cfg.withType && (
        <td>
          <select className="input input-cell" aria-label="Jenis item" {...bind('jenis')}>
            {JENIS_ITEM_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </td>
      )}
      <td>
        <input type="text" className="input input-cell" placeholder={cfg.namePlaceholder} {...bind('nama')} />
      </td>
      <td>
        <select className="input input-cell" aria-label="Satuan" {...bind('satuan')}>
          <option value="" disabled>Pilih satuan</option>
          {SATUAN_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </td>
      <td>
        <input type="number" min="0" step="any" className="input input-cell input-num" {...bind('volume')} />
      </td>
      <td>
        <input type="number" min="0" step="any" className="input input-cell input-num" {...bind('harga')} />
      </td>
      <td className="text-right tabular-nums">
        <span className="font-mono text-mono-md font-semibold text-on-surface">{formatRupiah(lineTotal(item))}</span>
      </td>
      <td className="text-center">
        <button type="button" className="btn btn-icon-danger" aria-label={cfg.removeLabel} onClick={() => onRemove(item.id)}>
          <Icon name="delete" />
        </button>
      </td>
    </tr>
  );
}

export default function ItemsSection({ group, items, subtotal, count, sectionError, rowErrors, onAdd, onChange, onRemove }) {
  const cfg = GROUPS[group];

  const columns = cfg.withType ? COLUMNS_WITH_TYPE : COLUMNS;

  return (
    <article className="card card-items">
      <header className="card-header-row">
        <div className="flex flex-col gap-1">
          <h2 className="card-title">{cfg.title}</h2>
          <p className="card-desc">{cfg.desc}</p>
        </div>
        <button id={`add-${group}-btn`} type="button" className="btn btn-tonal" onClick={onAdd}>
          <Icon name="add" />
          <span className="text-label-lg">{cfg.addLabel}</span>
        </button>
      </header>

      <div className="table-wrap">
        <table className="data-table">
          <colgroup>
            {columns.map((w, i) => (
              <col key={i} className={w} />
            ))}
          </colgroup>
          <thead>
            <tr>
              {cfg.withType && <th scope="col">Jenis</th>}
              <th scope="col">{cfg.nameHeader}</th>
              <th scope="col">Satuan</th>
              <th scope="col" className="text-right">Volume</th>
              <th scope="col" className="text-right">Harga Satuan (Rp)</th>
              <th scope="col" className="text-right">Harga Jumlah (Rp)</th>
              <th scope="col" className="text-center">
                <span className="sr-only">Aksi</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <ItemRow key={item.id} group={group} item={item} errors={rowErrors[item.id]} onChange={onChange} onRemove={onRemove} />
            ))}
          </tbody>
        </table>
      </div>

      {sectionError && (
        <p className="field-error" role="alert">
          {sectionError}
        </p>
      )}

      <div className="flex items-center justify-between pt-2">
        <span className="text-body-sm text-on-surface-variant">
          Subtotal {cfg.label} ({count} item)
        </span>
        <span className="font-mono text-mono-md font-semibold text-on-surface tabular-nums">{formatRupiah(subtotal)}</span>
      </div>
      {cfg.withType && (
        <p className="text-right text-body-sm text-on-surface-variant tabular-nums">
          Barang {formatRupiah(sumItems(items.filter((i) => i.jenis === 'barang')))} · Jasa{' '}
          {formatRupiah(sumItems(items.filter((i) => i.jenis === 'jasa')))}
        </p>
      )}
    </article>
  );
}
