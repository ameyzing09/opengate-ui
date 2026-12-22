import { MotionConfig } from 'motion/react'
import { Suspense } from 'react'
import { RouterProvider } from 'react-router-dom'
import { ErrorBoundary } from '@src/app/ErrorBoundary'
import { router } from '@src/app/router'

export function AppRoot() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <Suspense fallback={<Splash />}>
          <RouterProvider router={router} />
        </Suspense>
      </MotionConfig>
    </ErrorBoundary>
  )
}

function Splash() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-muted)]">
      …
    </div>
  )
}
