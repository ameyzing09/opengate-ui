import { createBrowserRouter, Navigate } from 'react-router-dom'
import { RequireAuth } from '@src/app/auth/RequireAuth'
import { RequireRole } from '@src/app/auth/RequireRole'
import { lazyScreen } from '@src/app/routes/lazyScreen'

const LoginPage = lazyScreen(() => import('@src/features/auth/LoginPage'))
const GateConsolePage = lazyScreen(
  () => import('@src/features/gate/GateConsolePage'),
)
const ResidentHomePage = lazyScreen(
  () => import('@src/features/resident/ResidentHomePage'),
)
const ResidentServicesPage = lazyScreen(
  () => import('@src/features/resident/ResidentServicesPage'),
)
const MyFlatKycPage = lazyScreen(
  () => import('@src/features/directory/MyFlatKycPage'),
)
const ResidentAccountsPage = lazyScreen(
  () => import('@src/features/ledger/ResidentAccountsPage'),
)
const CommitteePage = lazyScreen(
  () => import('@src/features/committee/CommitteePage'),
)
const PlaygroundPage = lazyScreen(
  () => import('@src/app/routes/PlaygroundPage'),
)

const prodRoutes = [
  { path: '/login', element: <LoginPage /> },
  {
    path: '/gate',
    element: (
      <RequireAuth>
        <RequireRole allow={['GUARD']}>
          <GateConsolePage />
        </RequireRole>
      </RequireAuth>
    ),
  },
  {
    path: '/home',
    element: (
      <RequireAuth>
        <RequireRole allow={['RESIDENT']}>
          <ResidentHomePage />
        </RequireRole>
      </RequireAuth>
    ),
  },
  {
    path: '/home/services',
    element: (
      <RequireAuth>
        <RequireRole allow={['RESIDENT']}>
          <ResidentServicesPage />
        </RequireRole>
      </RequireAuth>
    ),
  },
  {
    path: '/home/accounts',
    element: (
      <RequireAuth>
        <RequireRole allow={['RESIDENT']}>
          <ResidentAccountsPage />
        </RequireRole>
      </RequireAuth>
    ),
  },
  {
    path: '/home/my-flat',
    element: (
      <RequireAuth>
        <RequireRole allow={['RESIDENT']}>
          <MyFlatKycPage />
        </RequireRole>
      </RequireAuth>
    ),
  },
  {
    path: '/committee',
    element: (
      <RequireAuth>
        <RequireRole allow={['CHAIRMAN', 'SECRETARY', 'TREASURER']}>
          <CommitteePage />
        </RequireRole>
      </RequireAuth>
    ),
  },
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '*', element: <Navigate to="/login" replace /> },
]

const devExtra = [{ path: '/playground', element: <PlaygroundPage /> }]

export const router = createBrowserRouter(
  import.meta.env.DEV ? [...devExtra, ...prodRoutes] : prodRoutes,
)
