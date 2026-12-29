import { Suspense, lazy, type ComponentType } from 'react'
import { AppLoadingScreen } from '@src/design-system/primitives/AppLoadingScreen'

/** Lazy route chunk with a guaranteed loader (RR may not bubble to root Suspense). */
export function lazyScreen<P extends object = object>(
  importFn: () => Promise<{ default: ComponentType<P> }>,
) {
  const Lazy = lazy(importFn)
  return function LazyRouteScreen(props: P) {
    return (
      <Suspense fallback={<AppLoadingScreen />}>
        <Lazy {...props} />
      </Suspense>
    )
  }
}
