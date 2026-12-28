import { useTranslation } from 'react-i18next'
export function CommitteeOverviewTab() {
  const { t } = useTranslation()
  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">
        {t('committee.overviewTitle')}
      </h2>
      <p className="text-sm text-[var(--text-muted)]">
        {t('committee.overviewBody')}
      </p>
    </section>
  )
}
