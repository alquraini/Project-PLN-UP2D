import { Navigate } from 'react-router-dom';
import { useContract } from '../context/ContractFormContext.jsx';
import { validateInfo, validateItems } from '../lib/validate.js';

// Cegah lompat ke halaman berikutnya (atau buka langsung lewat URL)
// sebelum halaman sebelumnya valid.
export default function RequireStep({ step, children }) {
  const { form, items, grandTotal } = useContract();
  if (step >= 2 && !validateInfo(form).ok) return <Navigate to="/" replace />;
  if (step >= 3 && !validateItems(form, items, grandTotal).ok) return <Navigate to="/item" replace />;
  return children;
}