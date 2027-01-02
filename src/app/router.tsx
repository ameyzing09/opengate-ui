import { createBrowserRouter, Navigate } from 'react-router-dom'
import { RequireAuth } from '@src/app/auth/RequireAuth'
import { RequireRole } from '@src/app/auth/RequireRole'
import { SocietyBootstrapOutlet } from '@src/app/auth/SocietyBootstrapOutlet'
import { lazyScreen } from '@src/app/routes/lazyScreen'
import { RouteErrorPage } from '@src/app/routes/RouteErrorPage'

const LoginPage = lazyScreen(() => import('@src/features/auth/LoginPage'))
const SetupWizardPage = lazyScreen(
  () => import('@src/features/onboarding/SetupWizardPage'),
)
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
const CommitteeLayout = lazyScreen(
  () => import('@src/features/committee/CommitteeLayout'),
)
const CommitteePage = lazyScreen(
  () => import('@src/features/committee/CommitteePage'),
)
const CommitteeOnboardingPage = lazyScreen(
  () => import('@src/features/onboarding/committee/CommitteeOnboardingPage'),
)
const PlaygroundPage = lazyScreen(
  () => import('@src/app/routes/PlaygroundPage'),
)

const bootstrapRoutes = [
  { path: '/setup', element: <SetupWizardPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '*', element: <Navigate to="/login" replace /> },
]

const prodRoutes = [
  {
    element: <SocietyBootstrapOutlet />,
    children: bootstrapRoutes,
  },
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
          <CommitteeLayout />
        </RequireRole>
      </RequireAuth>
    ),
    children: [
      { index: true, element: <CommitteePage /> },
      {
        path: 'onboarding',
        element: (
          <RequireRole allow={['CHAIRMAN', 'SECRETARY']}>
            <CommitteeOnboardingPage />
          </RequireRole>
        ),
      },
    ],
  },
]

const devExtra = [{ path: '/playground', element: <PlaygroundPage /> }]

export const router = createBrowserRouter([
  {
    errorElement: <RouteErrorPage />,
    children: import.meta.env.DEV ? [...devExtra, ...prodRoutes] : prodRoutes,
  },
])
