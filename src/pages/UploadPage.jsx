// HALAMAN 3

import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Banner from '../components/Banner.jsx';
import Icon from '../components/Icon.jsx';
import StepActions from '../components/StepActions.jsx';
import { useContract } from '../context/ContractFormContext.jsx';
import { ACCEPT, MAX_SIZE_MB, uploadToDrive, validateFile } from '../lib/driveUpload.js';
import { formatRupiah, formatSize } from '../lib/format.js';

// Halaman 3: pilih file dari komputer -> upload -> tersimpan di Google Drive.
export default function UploadPage() {
  const c = useContract();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const abortRef = useRef(null);

  const [file, setFile] = useState(null);
  const [status, setStatus] = useState(c.driveFile ? 'done' : 'idle'); // idle | uploading | done | error
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => () => abortRef.current?.abort(), []);

  const pick = (picked) => {
    if (!picked) return;
    const message = validateFile(picked);
    setError(message);
    if (message) return setFile(null);
    setFile(picked);
    setStatus('idle');
    c.setDriveFile(null);
  };

  const upload = async () => {
    if (!file) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus('uploading');
    setProgress(0);
    setError('');
    try {
      const res = await uploadToDrive(file, {
        signal: controller.signal,
        onProgress: setProgress,
        meta: { nomor_kontrak: c.form.nomor, nama_kontrak: c.form.nama },
      });
      c.setDriveFile({ id: res.id, name: res.name, url: res.webViewLink });
      setStatus('done');
    } catch (err) {
      if (err.name === 'AbortError') return setStatus('idle');
      setStatus('error');
      setError(err.message);
    }
  };

  const replace = () => {
    c.setDriveFile(null);
    setFile(null);
    setStatus('idle');
    setError('');
  };

  return (
    <div className="flex flex-col gap-6">
      {c.banner && <Banner type={c.banner.type} text={c.banner.text} onClose={c.closeBanner} />}

      <article className="card">
        <header className="card-header">
          <h2 className="card-title">Upload Dokumen Kontrak</h2>
          <p className="card-desc">
            File dipilih dari komputer, lalu diunggah dan disimpan di Google Drive yang tertaut.
          </p>
        </header>

        {status === 'done' && c.driveFile ? (
          <div className="banner banner-success">
            <div className="flex items-center gap-3">
              <Icon name="cloud_done" size={20} />
              <div className="flex flex-col">
                <span className="font-semibold">Terupload ke Google Drive</span>
                <a href={c.driveFile.url} target="_blank" rel="noreferrer" className="underline">
                  {c.driveFile.name}
                </a>
              </div>
            </div>
            <button type="button" className="btn btn-outline" onClick={replace}>
              <span className="text-label-lg">Ganti File</span>
            </button>
          </div>
        ) : (
          <>
            <div
              className="dropzone"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                pick(e.dataTransfer.files[0]);
              }}
            >
              <Icon name="upload_file" size={32} className="text-on-surface-variant" />
              <p className="text-body-md text-on-surface">Tarik file ke sini, atau</p>
              <button type="button" className="btn btn-tonal" onClick={() => inputRef.current.click()} disabled={status === 'uploading'}>
                <span className="text-label-lg">Pilih dari Komputer</span>
              </button>
              <p className="field-hint">PDF, DOC, DOCX, JPG, PNG · maksimal {MAX_SIZE_MB} MB</p>
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPT}
                hidden
                aria-label="Pilih file dokumen"
                onChange={(e) => {
                  pick(e.target.files[0]);
                  e.target.value = '';
                }}
              />
            </div>

            {file && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-field border border-outline-variant px-4 py-3">
                <div className="flex items-center gap-3">
                  <Icon name="description" size={20} className="text-primary" />
                  <div className="flex flex-col">
                    <span className="text-label-lg text-on-surface">{file.name}</span>
                    <span className="field-hint">{formatSize(file.size)}</span>
                  </div>
                </div>
                {status === 'uploading' ? (
                  <button type="button" className="btn btn-outline" onClick={() => abortRef.current?.abort()}>
                    <span className="text-label-lg">Batal</span>
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button type="button" className="btn btn-icon-danger" aria-label="Hapus file terpilih" onClick={() => setFile(null)}>
                      <Icon name="close" />
                    </button>
                    <button type="button" className="btn btn-primary" onClick={upload}>
                      <Icon name="cloud_upload" />
                      <span className="text-label-lg">Upload ke Google Drive</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {status === 'uploading' && (
              <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} className="flex flex-col gap-1.5">
                <div className="h-2 overflow-hidden rounded-full bg-surface-variant">
                  <div className="h-full rounded-full bg-primary transition-[width] duration-200" style={{ width: `${progress}%` }} />
                </div>
                <span className="field-hint">Mengunggah… {progress}%</span>
              </div>
            )}

            {error && (
              <p className="field-error" role="alert">
                {error}
              </p>
            )}
          </>
        )}
      </article>

      <article className="card card-items">
        <h3 className="font-headline text-title-md text-on-surface">Ringkasan Kontrak</h3>
        <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-body-md md:grid-cols-2">
          <div><dt className="field-hint">Nama Kontrak</dt><dd>{c.form.nama}</dd></div>
          <div><dt className="field-hint">Nomor Kontrak</dt><dd className="font-mono">{c.form.nomor}</dd></div>
          <div><dt className="field-hint">Vendor</dt><dd>{c.form.vendor}</dd></div>
          <div><dt className="field-hint">Total Nilai</dt><dd className="font-semibold">{formatRupiah(c.grandTotal)}</dd></div>
        </dl>
      </article>

      <StepActions
        onBack={() => navigate('/item')}
        nextLabel="Simpan Kontrak"
        nextIcon="save"
        nextType="button"
        onNext={c.finish}
        nextDisabled={status === 'uploading'}
      />
    </div>
  );
}