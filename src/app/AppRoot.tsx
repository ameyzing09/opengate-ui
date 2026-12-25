import { MotionConfig } from 'motion/react'
import { Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { RouterProvider } from 'react-router-dom'
import { ErrorBoundary } from '@src/app/ErrorBoundary'
import { AppServicesProvider } from '@src/app/services/AppServicesProvider'
import { router } from '@src/app/router'
import { DeploymentVersionStamp } from '@src/design-system/primitives/DeploymentVersionStamp'

export function AppRoot() {
  return (
    <ErrorBoundary>
      <AppServicesProvider>
        <DeploymentVersionStamp />
        <MotionConfig reducedMotion="user">
          <Suspense fallback={<Splash />}>
            <RouterProvider router={router} />
          </Suspense>
        </MotionConfig>
      </AppServicesProvider>
    </ErrorBoundary>
  )
}

function Splash() {
  const { t } = useTranslation()
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-muted)]">
      {t('app.loading')}
    </div>
  )
}
