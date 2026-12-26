import { useTranslation } from 'react-i18next'

export function LoadingLine() {
  const { t } = useTranslation()
  return (
    <p className="text-sm text-[var(--text-muted)]" aria-live="polite">
      {t('app.loading')}
    </p>
  )
}
