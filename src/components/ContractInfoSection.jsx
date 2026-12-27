import { JENIS_OPTIONS, TIPE_OPTIONS } from '../lib/constants.js';
import { Field, Input, Select } from './Field.jsx';

export default function ContractInfoSection({ form, errors, setField }) {
  const bind = (name) => ({
    value: form[name],
    invalid: Boolean(errors.fields[name]),
    onChange: (e) => setField(name, e.target.value),
  });

  return (
    <article className="card">
      <header className="card-header">
        <h2 className="card-title">Informasi Utama Kontrak</h2>
        <p className="card-desc">Pilih jenis dan tipe kontrak terlebih dahulu untuk menampilkan input item yang sesuai.</p>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Field label="Jenis Kontrak" hint="Menentukan form material dan/atau jasa di bawah" error={errors.fields.jenis}>
          <Select id="jenis-kontrak" name="jenis_kontrak" options={JENIS_OPTIONS} placeholder="Pilih jenis kontrak" {...bind('jenis')} />
        </Field>

        <Field label="Tipe Kontrak" hint="Bentuk dokumen perikatan kontrak" error={errors.fields.tipe}>
          <Select id="tipe-kontrak" name="tipe_kontrak" options={TIPE_OPTIONS} placeholder="Pilih tipe kontrak" {...bind('tipe')} />
        </Field>

        <Field label="Nama Kontrak" className="md:col-span-2" error={errors.fields.nama}>
          <Input id="nama-kontrak" name="nama_kontrak" type="text" placeholder="Masukkan nama lengkap kontrak" {...bind('nama')} />
        </Field>

        <Field label="Nomor Kontrak" className="md:col-span-2" error={errors.fields.nomor}>
          <Input id="nomor-kontrak" name="nomor_kontrak" type="text" mono placeholder="Contoh: 0046.SPBL/DAN.01.02/F16090000/2026" {...bind('nomor')} />
        </Field>

        <div className="grid grid-cols-1 gap-6 md:col-span-2 md:grid-cols-3">
          <Field label="Tanggal Kontrak" error={errors.fields.tanggal}>
            <Input id="tanggal-kontrak" name="tanggal_kontrak" type="date" icon="calendar_today" {...bind('tanggal')} />
          </Field>
          <Field label="Tanggal Efektif" error={errors.fields.tanggalEfektif}>
            <Input id="tanggal-efektif" name="tanggal_efektif" type="date" icon="calendar_today" {...bind('tanggalEfektif')} />
          </Field>
          <Field label="Tanggal Selesai" error={errors.fields.tanggalSelesai}>
            <Input id="tanggal-selesai" name="tanggal_selesai" type="date" icon="calendar_today" {...bind('tanggalSelesai')} />
          </Field>
        </div>
      </div>
    </article>
  );
}
