import { lazy, Suspense, type ComponentType } from 'react';
import { createBrowserRouter } from 'react-router';
import {
  CategoryPermissions,
  ModerationPermissions,
  OrganizationPermissions,
  PlatformPermissions,
  ReportPermissions,
  SignalPermissions,
} from '@/shared/domain/permissions';
import { PageLoader } from '@/shared/ui/Spinner';
import { AppShell } from '../layouts/AppShell';
import { AuthLayout } from '../layouts/AuthLayout';
import { RootLayout } from '../layouts/RootLayout';
import { NotFoundPage, RouteErrorPage } from '../pages/StatusPages';
import { GuestOnly, OptionalAuth, RequireAuth, RequirePermission } from './guards';

/** Code-split page: each route downloads its own chunk on first visit. */
const page = (load: () => Promise<{ default: ComponentType }>) => {
  const Page = lazy(load);
  return (
    <Suspense fallback={<PageLoader />}>
      <Page />
    </Suspense>
  );
};

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        element: <GuestOnly />,
        children: [
          { path: '/welcome', element: page(() => import('@/features/landing/pages/LandingPage')) },
          {
            element: <AuthLayout />,
            children: [
              { path: '/login', element: page(() => import('@/features/auth/pages/LoginPage')) },
              { path: '/register', element: page(() => import('@/features/auth/pages/RegisterPage')) },
              {
                path: '/forgot-password',
                element: page(() => import('@/features/auth/pages/ForgotPasswordPage')),
              },
              {
                path: '/reset-password',
                element: page(() => import('@/features/auth/pages/ResetPasswordPage')),
              },
            ],
          },
        ],
      },
      {
        // Open to everyone, inside the app's shell: guests get a sign-in in place of the account menu.
        element: <OptionalAuth />,
        children: [
          {
            element: <AppShell />,
            errorElement: <RouteErrorPage />,
            children: [
              { path: '/explore', element: page(() => import('@/features/signals/pages/ExplorePage')) },
              {
                path: '/signals/:id',
                element: page(() => import('@/features/signals/pages/SignalDetailPage')),
              },
            ],
          },
        ],
      },
      {
        // Opened from the emailed link, signed in or not.
        element: <AuthLayout />,
        children: [
          { path: '/confirm-email', element: page(() => import('@/features/auth/pages/ConfirmEmailPage')) },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppShell />,
            errorElement: <RouteErrorPage />,
            children: [
              { index: true, element: page(() => import('@/features/home/pages/HomePage')) },
              { path: '/account', element: page(() => import('@/features/account/pages/AccountPage')) },
              {
                element: <RequirePermission permission={ReportPermissions.Default} />,
                children: [
                  { path: '/reports', element: page(() => import('@/features/reports/pages/MyReportsPage')) },
                  {
                    path: '/reports/:id',
                    element: page(() => import('@/features/reports/pages/ReportDetailPage')),
                  },
                ],
              },
              {
                element: <RequirePermission permission={ReportPermissions.Manage} />,
                children: [
                  {
                    path: '/reports/new',
                    element: page(() => import('@/features/reports/pages/NewReportPage')),
                  },
                  {
                    path: '/reports/:id/edit',
                    element: page(() => import('@/features/reports/pages/EditReportPage')),
                  },
                ],
              },
              {
                element: <RequirePermission permission={ModerationPermissions.Default} />,
                children: [
                  {
                    path: '/moderation',
                    element: page(() => import('@/features/moderation/pages/ModerationQueuePage')),
                  },
                  {
                    path: '/moderation/:id',
                    element: page(() => import('@/features/moderation/pages/ModerationReportPage')),
                  },
                ],
              },
              {
                element: <RequirePermission permission={SignalPermissions.Default} />,
                children: [
                  {
                    path: '/following',
                    element: page(() => import('@/features/me/pages/FollowingPage')),
                  },
                ],
              },
              {
                element: <RequirePermission permission={CategoryPermissions.Default} />,
                children: [
                  {
                    path: '/matching',
                    element: page(() => import('@/features/categories/pages/MatchingSettingsPage')),
                  },
                ],
              },
              {
                element: <RequirePermission permission={OrganizationPermissions.Default} />,
                children: [
                  {
                    path: '/organization',
                    element: page(() => import('@/features/organizations/pages/OrganizationLayout')),
                    children: [
                      {
                        index: true,
                        element: page(
                          () => import('@/features/organizations/pages/OrganizationDashboardPage'),
                        ),
                      },
                      {
                        path: 'signals',
                        element: page(() => import('@/features/organizations/pages/OrganizationSignalsPage')),
                      },
                      {
                        path: 'areas',
                        element: page(() => import('@/features/organizations/pages/OrganizationAreasPage')),
                      },
                      {
                        path: 'members',
                        element: page(() => import('@/features/organizations/pages/OrganizationMembersPage')),
                      },
                    ],
                  },
                ],
              },
              {
                element: <RequirePermission permission={PlatformPermissions.Dashboard} />,
                children: [
                  {
                    path: '/admin',
                    element: page(() => import('@/features/platform/pages/PlatformDashboardPage')),
                  },
                ],
              },
              {
                element: <RequirePermission permission={OrganizationPermissions.Provision} />,
                children: [
                  {
                    path: '/platform/organizations',
                    element: page(() => import('@/features/organizations/pages/PlatformOrganizationsPage')),
                  },
                ],
              },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
]);
