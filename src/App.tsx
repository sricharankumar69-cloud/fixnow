import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { isDemo } from '@/lib/supabase';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from '@/stores/authStore';

// Landing, Auth & Legal
import LandingPage from '@/pages/LandingPage';
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage'));
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const LegalPage = lazy(() => import('@/pages/LegalPage'));

const Portal = lazy(() => import('@/components/layout/Portal'));
const DemoRoutes = import.meta.env.DEV ? lazy(() => import('./DemoRoutes')) : null;

function PageMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    const publicPage = import.meta.env.MODE !== 'staging' && ['/', '/privacy', '/terms'].includes(pathname);
    const title = pathname === '/' ? 'Your Appliances Deserve a Quick Fix' :
      pathname === '/privacy' ? 'Privacy policy' : pathname === '/terms' ? 'Terms of service' :
        pathname.startsWith('/auth/') ? 'Account access' : 'Dashboard';
    document.title = 'FixNow — ' + title;
    document.querySelector('meta[name="robots"]')?.setAttribute('content', publicPage ? 'index,follow' : 'noindex,nofollow');
  }, [pathname]);
  return null;
}

export default function App() {
  const { initialize } = useAuthStore();

  useEffect(() => {
    const unsubscribe = initialize();

    const loader = document.getElementById('app-loader');
    if (loader) {
      loader.classList.add('fade-out');
      setTimeout(() => loader.remove(), 350);
    }
    return unsubscribe;
  }, [initialize]);

  return (
    <BrowserRouter>
      {import.meta.env.MODE === 'staging' && <div className="bg-midnight text-white py-2 text-center text-sm">
        FixNow staging · Test accounts only · No real service or payment
      </div>}
      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
      <PageMetadata />
      <Suspense fallback={<p role="status">Loading FixNow…</p>}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
          <Route path="/auth/register" element={<RegisterPage />} />
          <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/privacy" element={<LegalPage type="privacy" />} />
          <Route path="/terms" element={<LegalPage type="terms" />} />

          {isDemo && DemoRoutes ? <Route path="/*" element={<DemoRoutes />} /> : <>
            <Route path="/customer/*" element={<Portal role="customer" />} />
            <Route path="/technician/*" element={<Portal role="technician" />} />
            <Route path="/admin/*" element={<Portal role="admin" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>}
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
