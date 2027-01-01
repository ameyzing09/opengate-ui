import { Suspense, lazy, type ComponentType } from 'react'
import { AppLoadingScreen } from '@src/design-system/primitives/AppLoadingScreen'
import { importWithChunkRecovery } from '@src/app/routes/chunkLoadRecovery'

/** Lazy route chunk with a guaranteed loader (RR may not bubble to root Suspense). */
export function lazyScreen<P extends object = object>(
  importFn: () => Promise<{ default: ComponentType<P> }>,
) {
  const Lazy = lazy(() => importWithChunkRecovery(importFn))
  return function LazyRouteScreen(props: P) {
    return (
      <Suspense fallback={<AppLoadingScreen />}>
        <Lazy {...props} />
      </Suspense>
    )
  }
}
