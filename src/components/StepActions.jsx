import Icon from './Icon.jsx';

// Tombol bawah tiap halaman. Kiri: Kembali atau Reset. Kanan: aksi lanjut.
export default function StepActions({
  onBack,
  onReset,
  nextLabel,
  nextIcon = 'arrow_forward',
  nextType = 'submit',
  onNext,
  nextDisabled = false,
}) {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3">
      <div>
        {onBack && (
          <button type="button" className="btn btn-outline" onClick={onBack}>
            <Icon name="arrow_back" />
            <span className="text-label-lg">Kembali</span>
          </button>
        )}
        {onReset && (
          <button type="button" className="btn btn-outline" onClick={onReset}>
            <span className="text-label-lg">Reset Form</span>
          </button>
        )}
      </div>
      <button type={nextType} className="btn btn-primary" onClick={onNext} disabled={nextDisabled}>
        <span className="text-label-lg">{nextLabel}</span>
        <Icon name={nextIcon} />
      </button>
    </footer>
  );
}