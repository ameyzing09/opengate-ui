import { useTranslation } from 'react-i18next'

export function OfflineQueueSkeleton() {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-3" aria-busy="true" aria-live="polite">
      <span className="sr-only">{t('app.loading')}</span>
      {[0, 1].map((key) => (
        <div key={key} className="rounded-xl bg-[var(--bg-surface)] p-3">
          <div className="mb-2 h-4 w-24 animate-pulse rounded bg-[var(--bg-elevated)]" />
          <div className="h-3 w-16 animate-pulse rounded bg-[var(--bg-elevated)]" />
        </div>
      ))}
    </div>
  )
}
