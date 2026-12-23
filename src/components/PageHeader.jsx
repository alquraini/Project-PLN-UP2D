import { LIST_URL } from '../lib/constants.js';
import Icon from './Icon.jsx';

function goBack() {
  if (window.history.length > 1 && document.referrer) window.history.back();
  else window.location.href = LIST_URL;
}

export default function PageHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-outline-variant bg-primary">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
        <div className="flex items-center gap-3">
          <button type="button" className="btn btn-icon" aria-label="Kembali ke daftar kontrak" onClick={goBack}>
            <Icon name="arrow_back" size={20} />
          </button>
          <div className="flex flex-col">
            <h1 className="font-headline text-headline-md text-balance text-on-primary">Input Kontrak Baru</h1>
            <p className="text-body-sm text-on-primary">
              Pencatatan data kontrak pengadaan dan rincian item pekerjaan
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
