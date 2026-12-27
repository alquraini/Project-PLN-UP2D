import { createContext, useContext } from 'react';
import { useContractForm } from '../hooks/useContractForm.js';

const ContractFormContext = createContext(null);

// State form dipegang di sini supaya tetap ada saat pindah antar halaman.
export function ContractFormProvider({ children }) {
  const value = useContractForm();
  return <ContractFormContext.Provider value={value}>{children}</ContractFormContext.Provider>;
}

export function useContract() {
  const ctx = useContext(ContractFormContext);
  if (!ctx) throw new Error('useContract harus dipakai di dalam <ContractFormProvider>');
  return ctx;
}