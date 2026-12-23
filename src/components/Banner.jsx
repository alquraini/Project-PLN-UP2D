import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';

const VARIANTS = {
  success: { className: 'banner-success', icon: 'check_circle', role: 'status', close: 'Tutup notifikasi' },
  error: { className: 'banner-error', icon: 'error', role: 'alert', close: 'Tutup peringatan' },
};

export default function Banner({ type, text, onClose }) {
  const ref = useRef(null);
  const v = VARIANTS[type];

  // Pastikan banner terlihat setelah Simpan ditekan.
  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [type, text]);

  return (
    <div ref={ref} role={v.role} className={`banner ${v.className}`}>
      <div className="flex items-center gap-3">
        <Icon name={v.icon} size={20} />
        <span>{text}</span>
      </div>
      <button type="button" aria-label={v.close} className="cursor-pointer hover:opacity-75" onClick={onClose}>
        <Icon name="close" />
      </button>
    </div>
  );
}
