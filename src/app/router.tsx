import { createBrowserRouter, Navigate } from 'react-router-dom';
import { LandingPage } from '../features/auth/pages/LandingPage';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { SignupPage } from '../features/auth/pages/SignupPage';
import { VerifyEmailPage } from '../features/auth/pages/VerifyEmailPage';
import { SetPasswordPage } from '../features/auth/pages/SetPasswordPage';
import { WelcomePage } from '../features/auth/pages/WelcomePage';
import { ForgotPasswordPage } from '../features/auth/pages/ForgotPasswordPage';
import { AdminLoginPage } from '../features/auth/pages/AdminLoginPage';
import { GuestRoute, ProtectedRoute } from '../features/auth/components/RouteGuards';
import { DashboardPlaceholderPage } from '../features/dashboard/pages/DashboardPlaceholderPage';
import { KycPage } from '../features/kyc/pages/KycPage';

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      { path: '/', element: <LandingPage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <SignupPage /> },
      { path: '/verify-email', element: <VerifyEmailPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      { path: '/vforgot-password', element: <Navigate to="/forgot-password" replace /> },
      { path: '/admin/login', element: <AdminLoginPage /> },
    ],
  },
  { path: '/set-password', element: <SetPasswordPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      { path: '/welcome', element: <WelcomePage /> },
      { path: '/app', element: <DashboardPlaceholderPage /> },
      { path: '/app/kyc', element: <KycPage /> },
      { path: '/app/transactions', element: <DashboardPlaceholderPage /> },
      { path: '/app/wallets', element: <DashboardPlaceholderPage /> },
      { path: '/app/split-rules', element: <DashboardPlaceholderPage /> },
      {
        path: '/admin',
        element: <main className="p-8 text-lg font-medium text-[#101828]">Admin Dashboard (Next Layer)</main>,
      },
    ],
  },
  { path: '*', element: <Navigate to="/login" replace /> },
]);
