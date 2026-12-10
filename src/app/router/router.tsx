import { lazy, Suspense, type ComponentType } from 'react';
import { createBrowserRouter } from 'react-router';
import { PageLoader } from '@/shared/ui/Spinner';
import { AppShell } from '../layouts/AppShell';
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
        children: [{ path: '/welcome', element: page(() => import('@/features/landing/pages/LandingPage')) }],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppShell />,
            errorElement: <RouteErrorPage />,
            children: [
              { index: true, element: page(() => import('@/features/home/pages/HomePage')) },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
]);
