import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { ContractFormProvider } from './context/ContractFormContext.jsx';
import './styles/index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ContractFormProvider>
        <App />
      </ContractFormProvider>
    </BrowserRouter>
  </StrictMode>,
);