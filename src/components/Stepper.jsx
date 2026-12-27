import { Link, useLocation } from 'react-router-dom';
import Icon from './Icon.jsx';

export const STEPS = [
  { path: '/', label: 'Informasi Kontrak' },
  { path: '/item', label: 'Rincian Item' },
  { path: '/upload', label: 'Upload Dokumen' },
];

export default function Stepper() {
  const { pathname } = useLocation();
  const current = Math.max(0, STEPS.findIndex((s) => s.path === pathname));

  return (
    <nav aria-label="Langkah pengisian">
      <ol className="flex items-center gap-3">
        {STEPS.map((step, i) => {
          const state = i < current ? 'done' : i === current ? 'current' : 'todo';
          const content = (
            <>
              <span className="step-dot">{state === 'done' ? <Icon name="check" size={16} /> : i + 1}</span>
              <span className="step-label hidden sm:inline">{step.label}</span>
            </>
          );
          return (
            <li key={step.path} className="step" data-state={state} aria-current={state === 'current' ? 'step' : undefined}>
              {state === 'done' ? (
                <Link to={step.path} className="flex items-center gap-2">
                  {content}
                </Link>
              ) : (
                content
              )}
              {i < STEPS.length - 1 && <span className="step-line" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}