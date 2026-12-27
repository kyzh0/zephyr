/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense, useEffect, type ComponentType } from 'react';
import { createBrowserRouter, Link, Outlet, useNavigate } from 'react-router';

import { SW_MSG, type SWMessage } from '@/lib/sw-protocol';

import Map from './pages/Map';

const ExportMapData = lazy(() => import('./pages/ExportMapData'));

const ProtectedRoute = lazy(() => import('./pages/ProtectedRoute'));
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const AdminAddStation = lazy(() => import('./pages/AdminAddStation'));
const AdminAddWebcam = lazy(() => import('./pages/AdminAddWebcam'));
const AdminAddSounding = lazy(() => import('./pages/AdminAddSounding'));
const AdminAddSite = lazy(() => import('./pages/AdminAddSite'));
const AdminAddLanding = lazy(() => import('./pages/AdminAddLanding'));
const AdminEditStation = lazy(() => import('./pages/AdminEditStation'));
const AdminEditSite = lazy(() => import('./pages/AdminEditSite'));
const AdminEditLanding = lazy(() => import('./pages/AdminEditLanding'));
const AdminEditWebcam = lazy(() => import('./pages/AdminEditWebcam'));
const AdminEditSounding = lazy(() => import('./pages/AdminEditSounding'));
const AdminAddClient = lazy(() => import('./pages/AdminAddClient'));
const AdminEditClient = lazy(() => import('./pages/AdminEditClient'));

import { usePageTracking } from './hooks/usePageTracking';

function PublicRouteUnavailable() {
  return (
    <section className="fixed inset-x-4 top-1/4 z-50 mx-auto max-w-md rounded-lg border bg-background p-5 shadow">
      <h1 className="font-semibold">This view couldn’t load</h1>
      <p className="mt-2 text-sm">Check your connection and try again.</p>
      <div className="mt-3 flex gap-4">
        <Link className="underline" to="/" replace>
          Return to map
        </Link>
        {/* a new deploy can remove the chunk this tab asks for, only a reload picks up the new build */}
        <button type="button" className="underline" onClick={() => window.location.reload()}>
          Reload
        </button>
      </div>
    </section>
  );
}

// A rejected import must reject here so react-router drops it from its lazy cache and retries on the
// next navigation. The route's errorElement renders in the map's outlet, so the map stays usable.
function lazyPublic(load: () => Promise<{ default: ComponentType }>) {
  return async () => ({ Component: (await load()).default });
}

function RootLayout() {
  usePageTracking();
  const navigate = useNavigate();

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const handler = (event: MessageEvent<SWMessage>) => {
      if (event.data?.type === SW_MSG.NAVIGATE && event.data.url) {
        navigate(event.data.url);
      }
    };
    navigator.serviceWorker.addEventListener('message', handler);
    return () => navigator.serviceWorker.removeEventListener('message', handler);
  }, [navigate]);

  return (
    <Suspense fallback={null}>
      <Outlet />
    </Suspense>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        path: '',
        element: <Map />,
        children: [
          {
            path: 'stations/:id',
            lazy: lazyPublic(() => import('./pages/Station')),
            errorElement: <PublicRouteUnavailable />
          },
          {
            path: 'webcams/:id',
            lazy: lazyPublic(() => import('./pages/Webcam')),
            errorElement: <PublicRouteUnavailable />
          },
          {
            path: 'soundings/:id',
            lazy: lazyPublic(() => import('./pages/Sounding')),
            errorElement: <PublicRouteUnavailable />
          },
          {
            path: 'sites/:id',
            lazy: lazyPublic(() => import('./pages/Site')),
            errorElement: <PublicRouteUnavailable />
          },
          {
            path: 'landings/:id',
            lazy: lazyPublic(() => import('./pages/Landing')),
            errorElement: <PublicRouteUnavailable />
          },
          {
            path: 'grid',
            lazy: lazyPublic(() => import('./pages/GridViewDialog')),
            errorElement: <PublicRouteUnavailable />
          },
          {
            path: 'help',
            lazy: lazyPublic(() => import('./pages/HelpDialog')),
            errorElement: <PublicRouteUnavailable />
          },
          {
            path: 'donate',
            lazy: lazyPublic(() => import('./pages/DonateDialog')),
            errorElement: <PublicRouteUnavailable />
          },
          {
            path: 'contact',
            lazy: lazyPublic(() => import('./pages/ContactDialog')),
            errorElement: <PublicRouteUnavailable />
          },
          {
            path: 'notifications',
            lazy: lazyPublic(() => import('./pages/AlertsDialog')),
            errorElement: <PublicRouteUnavailable />
          },
          {
            path: 'export-map-data',
            element: <ExportMapData />,
            errorElement: <PublicRouteUnavailable />
          }
        ]
      },
      {
        path: 'admin',
        children: [
          {
            path: 'login',
            element: <AdminLoginPage />
          },
          {
            element: <ProtectedRoute />,
            children: [
              { path: 'dashboard', element: <AdminDashboard /> },
              { path: 'stations', element: <AdminDashboard tab="stations" /> },
              { path: 'webcams', element: <AdminDashboard tab="webcams" /> },
              { path: 'soundings', element: <AdminDashboard tab="soundings" /> },
              { path: 'sites', element: <AdminDashboard tab="sites" /> },
              { path: 'landings', element: <AdminDashboard tab="landings" /> },
              { path: 'donations', element: <AdminDashboard tab="donations" /> },
              { path: 'clients', element: <AdminDashboard tab="clients" /> },
              { path: 'stations/add', element: <AdminAddStation /> },
              { path: 'webcams/add', element: <AdminAddWebcam /> },
              { path: 'soundings/add', element: <AdminAddSounding /> },
              { path: 'sites/add', element: <AdminAddSite /> },
              { path: 'landings/add', element: <AdminAddLanding /> },
              { path: 'clients/add', element: <AdminAddClient /> },
              { path: 'stations/:id', element: <AdminEditStation /> },
              { path: 'sites/:id', element: <AdminEditSite /> },
              { path: 'landings/:id', element: <AdminEditLanding /> },
              { path: 'webcams/:id', element: <AdminEditWebcam /> },
              { path: 'soundings/:id', element: <AdminEditSounding /> },
              { path: 'clients/:id', element: <AdminEditClient /> }
            ]
          }
        ]
      }
    ]
  }
]);
