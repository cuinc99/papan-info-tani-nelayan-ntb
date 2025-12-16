import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AdminProvider } from './context/AdminContext';
import { HomePage } from './pages/HomePage';
import { JagungPage } from './pages/JagungPage';
import { EsBalokPage } from './pages/EsBalokPage';
import { KalkulatorPage } from './pages/KalkulatorPage';
import { LaporPage } from './pages/LaporPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function App() {
  return (
    <AdminProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/jagung" element={<JagungPage />} />
          <Route path="/es-balok" element={<EsBalokPage />} />
          <Route path="/kalkulator" element={<KalkulatorPage />} />
          <Route path="/lapor" element={<LaporPage />} />
          <Route path="/admin" element={<AdminLoginPage />} />
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        </Routes>
      </BrowserRouter>
    </AdminProvider>
  );
}

export default App;
