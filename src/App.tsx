import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AppProvider } from './store/AppContext';
import { SmoothScroll } from './components/SmoothScroll';
import { ToastContainer } from './components/ToastContainer';
import { CorporateSite } from './pages/CorporateSite';
import { LoginPage } from './pages/LoginPage';
import { PlatformLayout } from './components/PlatformLayout';
import { ExecutiveDashboardPage } from './pages/ExecutiveDashboardPage';
import { B2BIntelligencePage } from './pages/B2BIntelligencePage';
import { CrmPage } from './pages/CrmPage';
import { InvestorPortalPage } from './pages/InvestorPortalPage';
import { WaterControlPage } from './pages/WaterControlPage';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrowserRouter>
          <SmoothScroll />
          <Routes>
            <Route path="/" element={<CorporateSite />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/platform" element={<PlatformLayout />}>
              <Route index element={<Navigate to="/platform/dashboard" replace />} />
              <Route path="dashboard" element={<ExecutiveDashboardPage />} />
              <Route path="b2b" element={<B2BIntelligencePage />} />
              <Route path="crm" element={<CrmPage />} />
              <Route path="investor" element={<InvestorPortalPage />} />
              <Route path="monitoring" element={<WaterControlPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <ToastContainer />
        </BrowserRouter>
      </AppProvider>
    </MotionConfig>
  );
}

export default App;
