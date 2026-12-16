import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Portal from '@/components/layout/Portal';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from '@/stores/authStore';

// Landing, Auth & Legal
import LandingPage from '@/pages/LandingPage';
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage';
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';
import LegalPage from '@/pages/LegalPage';

// Customer
import CustomerLayout from '@/components/layout/CustomerLayout';
import CustomerOverview from '@/pages/customer/CustomerOverview';
import BookServicePage from '@/pages/customer/BookServicePage';
import MyBookingsPage from '@/pages/customer/MyBookingsPage';
import SavedAddressesPage from '@/pages/customer/SavedAddressesPage';
import PaymentsPage from '@/pages/customer/PaymentsPage';
import ReviewsPage from '@/pages/customer/ReviewsPage';
import CustomerSupportPage from '@/pages/customer/CustomerSupportPage';
import CustomerSettingsPage from '@/pages/customer/CustomerSettingsPage';

// Technician
import TechnicianLayout from '@/components/layout/TechnicianLayout';
import TechnicianOverview from '@/pages/technician/TechnicianOverview';
import NewRequestsPage from '@/pages/technician/NewRequestsPage';
import ActiveJobsPage from '@/pages/technician/ActiveJobsPage';
import CompletedJobsPage from '@/pages/technician/CompletedJobsPage';
import TechnicianEarningsPage from '@/pages/technician/TechnicianEarningsPage';
import TechnicianReviewsPage from '@/pages/technician/TechnicianReviewsPage';
import TechnicianProfilePage from '@/pages/technician/TechnicianProfilePage';
import TechnicianSettingsPage from '@/pages/technician/TechnicianSettingsPage';

// Admin
import AdminLayout from '@/components/layout/AdminLayout';
import AdminOverview from '@/pages/admin/AdminOverview';
import AdminApprovalsPage from '@/pages/admin/AdminApprovalsPage';
import AdminBookingsPage from '@/pages/admin/AdminBookingsPage';
import AdminServicesPricingPage from '@/pages/admin/AdminServicesPricingPage';
import AdminPaymentsPage from '@/pages/admin/AdminPaymentsPage';
import AdminCommissionPage from '@/pages/admin/AdminCommissionPage';
import AdminReportsPage from '@/pages/admin/AdminReportsPage';
import AdminCustomersPage from '@/pages/admin/AdminCustomersPage';
import AdminTechniciansPage from '@/pages/admin/AdminTechniciansPage';
import AdminComplaintsPage from '@/pages/admin/AdminComplaintsPage';
import AdminSettingsPage from '@/pages/admin/AdminSettingsPage';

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
      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
        <Route path="/auth/register" element={<RegisterPage />} />
        <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/privacy" element={<LegalPage type="privacy" />} />
        <Route path="/terms" element={<LegalPage type="terms" />} />

        {/* Customer Portal */}
        <Route path="/customer" element={<Portal role="customer"><CustomerLayout /></Portal>}>
          <Route index element={<CustomerOverview />} />
          <Route path="book" element={<BookServicePage />} />
          <Route path="bookings" element={<MyBookingsPage />} />
          <Route path="addresses" element={<SavedAddressesPage />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="reviews" element={<ReviewsPage />} />
          <Route path="support" element={<CustomerSupportPage />} />
          <Route path="settings" element={<CustomerSettingsPage />} />
        </Route>

        {/* Technician Portal */}
        <Route path="/technician" element={<Portal role="technician"><TechnicianLayout /></Portal>}>
          <Route index element={<TechnicianOverview />} />
          <Route path="requests" element={<NewRequestsPage />} />
          <Route path="active" element={<ActiveJobsPage />} />
          <Route path="completed" element={<CompletedJobsPage />} />
          <Route path="earnings" element={<TechnicianEarningsPage />} />
          <Route path="reviews" element={<TechnicianReviewsPage />} />
          <Route path="profile" element={<TechnicianProfilePage />} />
          <Route path="settings" element={<TechnicianSettingsPage />} />
        </Route>

        {/* Admin Portal */}
        <Route path="/admin" element={<Portal role="admin"><AdminLayout /></Portal>}>
          <Route index element={<AdminOverview />} />
          <Route path="approvals" element={<AdminApprovalsPage />} />
          <Route path="bookings" element={<AdminBookingsPage />} />
          <Route path="services" element={<AdminServicesPricingPage />} />
          <Route path="pricing" element={<AdminServicesPricingPage />} />
          <Route path="payments" element={<AdminPaymentsPage />} />
          <Route path="commission" element={<AdminCommissionPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="customers" element={<AdminCustomersPage />} />
          <Route path="technicians" element={<AdminTechniciansPage />} />
          <Route path="complaints" element={<AdminComplaintsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
