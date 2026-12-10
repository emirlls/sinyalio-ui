import { lazy, Suspense, type ComponentType } from 'react';
import { createBrowserRouter } from 'react-router';
import { PageLoader } from '@/shared/ui/Spinner';
import { AppShell } from '../layouts/AppShell';
import { AuthLayout } from '../layouts/AuthLayout';
import { RootLayout } from '../layouts/RootLayout';
import { NotFoundPage, RouteErrorPage } from '../pages/StatusPages';
import { GuestOnly, RequireAuth } from './guards';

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
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
]);
