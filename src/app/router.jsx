import { Navigate, createBrowserRouter } from 'react-router'
import { PageLoader } from '@/shared/ui/PageLoader'
import { RequireAdmin } from '@/features/auth/components/RequireAdmin'
import { PublicLayout } from './layouts/PublicLayout'
import HomePage from '@/pages/public/HomePage'
import CustomPage from '@/pages/public/CustomPage'
import NotFoundPage from '@/pages/public/NotFoundPage'
import ErrorPage from '@/pages/public/ErrorPage'

// The admin is code-split: visitors never download it.
const admin = (load) => async () => ({ Component: (await load()).default })

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      // Old multi-page URLs now point at sections of the one-page site.
      ...['voice', 'posters'].map((id) => ({ path: id, element: <Navigate to={`/#${id}`} replace /> })),
      { path: 'about', element: <Navigate to="/" replace /> },
      { path: 'p/:slug', element: <CustomPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: 'admin',
    errorElement: <ErrorPage />,
    // Shown while the lazy admin chunk loads on a direct visit.
    hydrateFallbackElement: <PageLoader />,
    children: [
      { path: 'login', lazy: admin(() => import('@/pages/admin/AdminLoginPage')) },
      {
        element: <RequireAdmin />,
        children: [
          {
            lazy: async () => ({ Component: (await import('./layouts/AdminLayout')).AdminLayout }),
            children: [
              { index: true, lazy: admin(() => import('@/pages/admin/AdminDashboardPage')) },
              { path: 'hero', lazy: admin(() => import('@/pages/admin/AdminHeroPage')) },
              { path: 'showreel', lazy: admin(() => import('@/pages/admin/AdminShowreelPage')) },
              { path: 'projects', lazy: admin(() => import('@/pages/admin/AdminProjectsPage')) },
              { path: 'projects/:id', lazy: admin(() => import('@/pages/admin/AdminProjectEditPage')) },
              { path: 'posters', lazy: admin(() => import('@/pages/admin/AdminPostersPage')) },
              { path: 'posters/:id', lazy: admin(() => import('@/pages/admin/AdminPosterEditPage')) },
              { path: 'pages', lazy: admin(() => import('@/pages/admin/AdminPagesPage')) },
            ],
          },
        ],
      },
    ],
  },
])
