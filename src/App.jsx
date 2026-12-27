import { Navigate, Route, Routes } from 'react-router-dom';
import PageHeader from './components/PageHeader.jsx';
import RequireStep from './components/RequireStep.jsx';
import Stepper from './components/Stepper.jsx';
import InfoPage from './pages/InfoPage.jsx';
import ItemsPage from './pages/ItemsPage.jsx';
import UploadPage from './pages/UploadPage.jsx';

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <PageHeader />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
        <Stepper />
        <Routes>
          <Route path="/" element={<InfoPage />} />
          <Route path="/item" element={<RequireStep step={2}><ItemsPage /></RequireStep>} />
          <Route path="/upload" element={<RequireStep step={3}><UploadPage /></RequireStep>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}