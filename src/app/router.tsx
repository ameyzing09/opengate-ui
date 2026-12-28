/* eslint-disable react-refresh/only-export-components -- route table */
import { lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { RequireAuth } from '@src/app/auth/RequireAuth'
import { RequireRole } from '@src/app/auth/RequireRole'

const LoginPage = lazy(() => import('@src/features/auth/LoginPage'))
const GateConsolePage = lazy(() => import('@src/features/gate/GateConsolePage'))
const ResidentHomePage = lazy(
  () => import('@src/features/resident/ResidentHomePage'),
)
const ResidentServicesPage = lazy(
  () => import('@src/features/resident/ResidentServicesPage'),
)
const MyFlatKycPage = lazy(
  () => import('@src/features/directory/MyFlatKycPage'),
)
const ResidentAccountsPage = lazy(
  () => import('@src/features/ledger/ResidentAccountsPage'),
)
const CommitteePage = lazy(
  () => import('@src/features/committee/CommitteePage'),
)
const PlaygroundPage = lazy(() => import('@src/app/routes/PlaygroundPage'))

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
