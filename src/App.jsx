import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider, useAuth } from './auth.jsx';
import LandingPage from './components/LandingPage.jsx';
import AuthPage from './components/AuthPage.jsx';
import GeneratorApp from './GeneratorApp.jsx';
import Preloader from './components/Preloader.jsx';
function RouteScroll() {
  const {
    pathname
  } = useLocation();
  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: 'instant'
    });
  }, [pathname]);
  return null;
}
function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="auth-gate-loading" role="status" aria-label="Checking your session"><span className="large-spinner" /></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname, notice: 'Log in or create a free account to build your resume.' }} />;
  return children;
}
export default function App() {
  return <BrowserRouter>
      <AuthProvider>
        <RouteScroll />
        <Preloader />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/app" element={<RequireAuth><GeneratorApp /></RequireAuth>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>;
}
