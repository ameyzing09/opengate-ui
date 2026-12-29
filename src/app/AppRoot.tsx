import { MotionConfig } from 'motion/react'
import { Suspense } from 'react'
import { RouterProvider } from 'react-router-dom'
import { ErrorBoundary } from '@src/app/ErrorBoundary'
import { AppServicesProvider } from '@src/app/services/AppServicesProvider'
import { router } from '@src/app/router'
import { AppLoadingScreen } from '@src/design-system/primitives/AppLoadingScreen'
import { DeploymentVersionStamp } from '@src/design-system/primitives/DeploymentVersionStamp'

export function AppRoot() {
  return (
    <ErrorBoundary>
      <AppServicesProvider>
        <DeploymentVersionStamp />
        <MotionConfig reducedMotion="user">
          <Suspense fallback={<AppLoadingScreen />}>
            <RouterProvider router={router} />
          </Suspense>
        </MotionConfig>
      </AppServicesProvider>
    </ErrorBoundary>
  )
}
