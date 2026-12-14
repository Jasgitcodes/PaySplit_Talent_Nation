import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom';
import { AdminGuestRoute, AdminRoute, GuestRoute, ProtectedRoute } from '../features/auth/components/RouteGuards';
import { RootLayout, RouteFallback, type RouteHandle } from './RootLayout';
import { NotFoundPage, RouteErrorPage } from './ErrorPages';

/**
 * Every page is its own chunk, so the landing page doesn't download the dashboard, KYC camera
 * code etc. React Router keeps the current page on screen while the next chunk loads.
 */
function page(
  path: string,
  load: () => Promise<{ Component: React.ComponentType }>,
  handle: RouteHandle = {},
): RouteObject {
  return { path, lazy: load, handle };
}

const signedIn = (title: string): RouteHandle => ({ title, noindex: true });

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    hydrateFallbackElement: <RouteFallback />,
    children: [
      {
        element: <GuestRoute />,
        children: [
          page('/', () => import('../features/auth/pages/LandingPage').then((m) => ({ Component: m.LandingPage }))),
          page('/login', () => import('../features/auth/pages/LoginPage').then((m) => ({ Component: m.LoginPage })), {
            title: 'Log in',
          }),
          page('/signup', () => import('../features/auth/pages/SignupPage').then((m) => ({ Component: m.SignupPage })), {
            title: 'Create your account',
          }),
          page(
            '/verify-email',
            () => import('../features/auth/pages/VerifyEmailPage').then((m) => ({ Component: m.VerifyEmailPage })),
            { title: 'Verify your email', noindex: true },
          ),
          page(
            '/forgot-password',
            () => import('../features/auth/pages/ForgotPasswordPage').then((m) => ({ Component: m.ForgotPasswordPage })),
            { title: 'Reset your password' },
          ),
        ],
      },
      {
        element: <AdminGuestRoute />,
        children: [
          page(
            '/admin/login',
            () => import('../features/auth/pages/AdminLoginPage').then((m) => ({ Component: m.AdminLoginPage })),
            { title: 'Admin log in', noindex: true },
          ),
        ],
      },
      page(
        '/set-password',
        () => import('../features/auth/pages/SetPasswordPage').then((m) => ({ Component: m.SetPasswordPage })),
        { title: 'Set your password', noindex: true },
      ),
      {
        element: <ProtectedRoute />,
        children: [
          page('/welcome', () => import('../features/auth/pages/WelcomePage').then((m) => ({ Component: m.WelcomePage })), signedIn('Welcome')),
          page('/app', () => import('../features/dashboard/pages/DashboardPage').then((m) => ({ Component: m.DashboardPage })), signedIn('Dashboard')),
          page('/app/kyc', () => import('../features/kyc/pages/KycPage').then((m) => ({ Component: m.KycPage })), signedIn('Verify your identity')),
          page(
            '/app/transactions',
            () => import('../features/transactions/pages/TransactionsPage').then((m) => ({ Component: m.TransactionsPage })),
            signedIn('Transactions'),
          ),
          page(
            '/app/destinations',
            () => import('../features/destinations/pages/DestinationsPage').then((m) => ({ Component: m.DestinationsPage })),
            signedIn('Destinations'),
          ),
          page(
            '/app/destinations/wallets/:walletId',
            () => import('../features/wallets/pages/WalletDetailPage').then((m) => ({ Component: m.WalletDetailPage })),
            signedIn('Wallet'),
          ),
          page(
            '/app/destinations/beneficiaries/:beneficiaryId',
            () => import('../features/beneficiaries/pages/BeneficiaryDetailPage').then((m) => ({ Component: m.BeneficiaryDetailPage })),
            signedIn('Beneficiary'),
          ),
          { path: '/app/wallets', element: <Navigate to="/app/destinations" replace /> },
          page(
            '/app/split-rules',
            () => import('../features/split-rules/pages/SplitRulesPage').then((m) => ({ Component: m.SplitRulesPage })),
            signedIn('Split rules'),
          ),
          page('/app/profile', () => import('../features/profile/pages/ProfilePage').then((m) => ({ Component: m.ProfilePage })), signedIn('Profile & settings')),
          { path: '/app/settings', element: <Navigate to="/app/profile" replace /> },
          {
            element: <AdminRoute />,
            children: [
              page('/admin', () => import('../features/admin/pages/AdminOverviewPage').then((m) => ({ Component: m.AdminOverviewPage })), signedIn('Admin Overview')),
              page('/admin/users', () => import('../features/admin/pages/AdminManageUsersPage').then((m) => ({ Component: m.AdminManageUsersPage })), signedIn('Manage Users')),
              page('/admin/users/:id', () => import('../features/admin/pages/AdminUserDetailPage').then((m) => ({ Component: m.AdminUserDetailPage })), signedIn('User Details')),
              page('/admin/salary-payments', () => import('../features/admin/pages/AdminSalaryPaymentsPage').then((m) => ({ Component: m.AdminSalaryPaymentsPage })), signedIn('Salary Payments')),
              page('/admin/settings', () => import('../features/admin/pages/AdminSettingsPage').then((m) => ({ Component: m.AdminSettingsPage })), signedIn('Admin Settings')),
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage />, handle: { title: 'Page not found', noindex: true } },
    ],
  },
]);
