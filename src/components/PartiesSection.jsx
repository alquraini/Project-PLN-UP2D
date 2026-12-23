import { PENGAWAS_OPTIONS } from '../lib/constants.js';
import { Field, Input, Select } from './Field.jsx';

export default function PartiesSection({ form, errors, setField }) {
  const bind = (name) => ({
    value: form[name],
    invalid: Boolean(errors.fields[name]),
    onChange: (e) => setField(name, e.target.value),
  });

  return (
    <article className="card">
      <header className="card-header">
        <h2 className="card-title">Pihak Pelaksana &amp; Pengawasan</h2>
        <p className="card-desc">Tentukan vendor pelaksana, direksi pekerjaan, serta jabatan pengawas pekerjaan.</p>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Field label="Vendor" error={errors.fields.vendor}>
          <Input id="vendor" name="vendor" type="text" icon="domain" placeholder="Nama perusahaan / vendor" {...bind('vendor')} />
        </Field>

        <Field label="Direksi Pekerjaan" error={errors.fields.direksi}>
          <Input id="direksi-pekerjaan" name="direksi_pekerjaan" type="text" icon="person" placeholder="Nama direksi pekerjaan" {...bind('direksi')} />
        </Field>

        <Field label="Pengawas Pekerjaan" error={errors.fields.pengawas}>
          <Select id="pengawas-pekerjaan" name="pengawas_pekerjaan" options={PENGAWAS_OPTIONS} placeholder="Pilih jabatan" {...bind('pengawas')} />
        </Field>
      </div>
    </article>
  );
}
