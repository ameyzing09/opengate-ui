import { useTranslation } from 'react-i18next'
import type { MeResponse } from '@src/core/api/authSchemas'

export function CommitteeOverviewTab({ role }: { role: MeResponse['role'] }) {
  const { t } = useTranslation()
  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">
        {t('committee.overviewTitle')}
      </h2>
      <p className="text-sm text-[var(--text-muted)]">
        {t('committee.overviewBody')}
      </p>
      {role === 'TREASURER' ? (
        <p className="rounded-xl bg-[var(--bg-elevated)] px-3 py-2 text-sm">
          {t('committee.treasurerNote')}
        </p>
      ) : null}
    </section>
  )
}
