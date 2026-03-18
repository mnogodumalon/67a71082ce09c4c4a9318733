import { HashRouter, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import DashboardOverview from '@/pages/DashboardOverview';
import AdminPage from '@/pages/AdminPage';
import LeadgenerierungPage from '@/pages/LeadgenerierungPage';
import VertriebsteamPage from '@/pages/VertriebsteamPage';
import VerkaufsaktivitaetenPage from '@/pages/VerkaufsaktivitaetenPage';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardOverview />} />
          <Route path="leadgenerierung" element={<LeadgenerierungPage />} />
          <Route path="vertriebsteam" element={<VertriebsteamPage />} />
          <Route path="verkaufsaktivitaeten" element={<VerkaufsaktivitaetenPage />} />
          <Route path="admin" element={<AdminPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}