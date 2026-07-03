import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { TenantProvider } from './context/TenantContext';
import { Dashboard } from './pages/Dashboard';
import { LeadDetailsPage } from './pages/LeadDetailsPage';
import { LeadsPage } from './pages/LeadsPage';

export default function App() {
  return (
    <TenantProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/leads" element={<LeadsPage />} />
          <Route path="/leads/:leadId" element={<LeadDetailsPage />} />
          <Route path="*" element={<Navigate replace to="/" />} />
        </Routes>
      </Layout>
    </TenantProvider>
  );
}
