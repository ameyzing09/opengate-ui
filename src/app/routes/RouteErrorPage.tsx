import { useEffect } from 'react'
import { useRouteError } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  hasChunkReloadBeenAttempted,
  isChunkLoadError,
  reloadOnceForChunkError,
} from '@src/app/routes/chunkLoadRecovery'
import { AppLoadingScreen } from '@src/design-system/primitives/AppLoadingScreen'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

export function RouteErrorPage() {
  const { t } = useTranslation()
  const error = useRouteError()
  const chunkError = isChunkLoadError(error)
  const recovering = chunkError && !hasChunkReloadBeenAttempted()

  useEffect(() => {
    if (chunkError) reloadOnceForChunkError()
  }, [chunkError])

  if (recovering) return <AppLoadingScreen />

  return (
    <main
      role="alert"
      className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[var(--bg-canvas)] px-6 text-center text-[var(--text-primary)]"
    >
      <p>{t('app.error')}</p>
      <TactileButton onClick={() => window.location.reload()}>
        {t('app.reload')}
      </TactileButton>
    </main>
  )
}
