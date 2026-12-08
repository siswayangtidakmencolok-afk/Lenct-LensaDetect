import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { AnalysisProvider } from './context/AnalysisContext';
import { AppShell } from './components/layout/AppShell';
import { OverviewPage } from './pages/OverviewPage';
import { BatchAnalysisPage } from './pages/BatchAnalysisPage';
import { AnalysisResultsPage } from './pages/AnalysisResultsPage';
import { RiskAssessmentPage } from './pages/RiskAssessmentPage';
import { CircularOptionsPage } from './pages/CircularOptionsPage';
import DetectionPage from './pages/DetectionPage';

// Standalone promo animation: outside the app shell and the analysis provider,
// so it makes no backend requests. Lazy-loaded to keep it out of the main bundle.
const PromoPage = lazy(() => import('./promo/PromoPage'));

const MainApp: React.FC = () => (
  <AnalysisProvider>
    <AppShell>
      <Routes>
        <Route path="/" element={<OverviewPage />} />
        <Route path="/analyze" element={<BatchAnalysisPage />} />
        <Route path="/results" element={<AnalysisResultsPage />} />
        <Route path="/risk" element={<RiskAssessmentPage />} />
        <Route path="/circular" element={<CircularOptionsPage />} />
        <Route path="/detect" element={<DetectionPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  </AnalysisProvider>
);

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/promo"
          element={
            <Suspense fallback={null}>
              <PromoPage />
            </Suspense>
          }
        />
        <Route path="*" element={<MainApp />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
