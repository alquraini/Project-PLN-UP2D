import Icon from './Icon.jsx';

// Pembungkus label + kontrol + hint + pesan error.
export function Field({ label, hint, error, className = '', children }) {
  return (
    <label className={`field ${className}`}>
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
      {error && (
        <span className="field-error" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}

export function Input({ icon, mono = false, invalid = false, className = '', ...props }) {
  const input = (
    <input
      className={`input ${mono ? 'input-mono' : ''} ${icon ? 'input-icon' : ''} ${className}`}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
  if (!icon) return input;
  return (
    <div className="relative flex items-center">
      <Icon name={icon} className="field-icon" />
      {input}
    </div>
  );
}

export function Select({ options, placeholder, invalid = false, ...props }) {
  return (
    <select className="input" aria-invalid={invalid || undefined} {...props}>
      <option value="" disabled>
        {placeholder}
      </option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
