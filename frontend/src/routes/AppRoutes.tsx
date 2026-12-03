import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { MainLayout } from '@/layouts/MainLayout';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { RoleBasedRoute } from '@/routes/RoleBasedRoute';

const HomePage = lazy(() => import('@/pages/public/HomePage').then((m) => ({ default: m.HomePage })));
const AboutPage = lazy(() => import('@/pages/public/InfoPages').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('@/pages/public/InfoPages').then((m) => ({ default: m.ContactPage })));
const FAQPage = lazy(() => import('@/pages/public/InfoPages').then((m) => ({ default: m.FAQPage })));
const PrivacyPage = lazy(() => import('@/pages/public/InfoPages').then((m) => ({ default: m.PrivacyPage })));
const TermsPage = lazy(() => import('@/pages/public/InfoPages').then((m) => ({ default: m.TermsPage })));
const AccessDeniedPage = lazy(() => import('@/pages/public/InfoPages').then((m) => ({ default: m.AccessDeniedPage })));
const NotFoundPage = lazy(() => import('@/pages/public/InfoPages').then((m) => ({ default: m.NotFoundPage })));

const SignInPage = lazy(() => import('@/pages/auth/SignInPage').then((m) => ({ default: m.SignInPage })));
const SignUpPage = lazy(() => import('@/pages/auth/SignUpPage').then((m) => ({ default: m.SignUpPage })));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/AuthRecoveryPages').then((m) => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('@/pages/auth/AuthRecoveryPages').then((m) => ({ default: m.ResetPasswordPage })));
const VerifyEmailPage = lazy(() => import('@/pages/auth/AuthRecoveryPages').then((m) => ({ default: m.VerifyEmailPage })));

const ExplorePage = lazy(() => import('@/pages/customer/ExplorePage').then((m) => ({ default: m.ExplorePage })));
const CarRentalPage = lazy(() => import('@/pages/customer/CarRentalPage').then((m) => ({ default: m.CarRentalPage })));
const CabServicesPage = lazy(() => import('@/pages/customer/CabServicesPage').then((m) => ({ default: m.CabServicesPage })));
const RoadsidePage = lazy(() => import('@/pages/customer/RoadsidePage').then((m) => ({ default: m.RoadsidePage })));
const ContinueJourneyPage = lazy(() => import('@/pages/customer/ContinueJourneyPage').then((m) => ({ default: m.ContinueJourneyPage })));
const ProviderDetailsPage = lazy(() => import('@/pages/customer/ProviderDetailsPage').then((m) => ({ default: m.ProviderDetailsPage })));
const DashboardPage = lazy(() => import('@/pages/customer/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const ProfilePage = lazy(() => import('@/pages/customer/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const AIAssistantPage = lazy(() => import('@/pages/customer/AIAssistantPage').then((m) => ({ default: m.AIAssistantPage })));

const PartnerRegisterPage = lazy(() => import('@/pages/partner/PartnerRegisterPage').then((m) => ({ default: m.PartnerRegisterPage })));
const PartnerDashboardPage = lazy(() => import('@/pages/partner/PartnerDashboardPage').then((m) => ({ default: m.PartnerDashboardPage })));
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));

export function AppRoutes() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center text-sm text-brand-muted">
          Loading page...
        </div>
      }
    >
      <Routes>
        <Route element={<MainLayout />}>
          {/* Public */}
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />

          {/* Auth */}
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />

          {/* Discovery */}
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/rentals" element={<CarRentalPage />} />
          <Route path="/cabs" element={<CabServicesPage />} />
          <Route path="/roadside-assistance" element={<RoadsidePage />} />
          <Route path="/continue-journey" element={<ContinueJourneyPage />} />
          <Route path="/providers/:providerId" element={<ProviderDetailsPage />} />

          {/* Authenticated Customer & General */}
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/saved-providers" element={<DashboardPage />} />
            <Route path="/ai-assistant" element={<AIAssistantPage />} />

            {/* Service Provider Partner Routes */}
            <Route element={<RoleBasedRoute allowedRoles={['provider']} />}>
              <Route path="/partner/register" element={<PartnerRegisterPage />} />
              <Route path="/partner/dashboard" element={<PartnerDashboardPage />} />
              <Route path="/partner/profile" element={<PartnerDashboardPage />} />
              <Route path="/partner/vehicles" element={<PartnerDashboardPage />} />
              <Route path="/partner/services" element={<PartnerDashboardPage />} />
              <Route path="/partner/reviews" element={<PartnerDashboardPage />} />
            </Route>

            {/* Admin Routes */}
            <Route element={<RoleBasedRoute allowedRoles={['admin']} />}>
              <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
              <Route path="/admin/users" element={<AdminDashboardPage />} />
              <Route path="/admin/providers" element={<AdminDashboardPage />} />
              <Route path="/admin/verifications" element={<AdminDashboardPage />} />
              <Route path="/admin/reviews" element={<AdminDashboardPage />} />
              <Route path="/admin/reports" element={<AdminDashboardPage />} />
              <Route path="/admin/categories" element={<AdminDashboardPage />} />
              <Route path="/admin/audit-logs" element={<AdminDashboardPage />} />
            </Route>
          </Route>

          <Route path="/403" element={<AccessDeniedPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
