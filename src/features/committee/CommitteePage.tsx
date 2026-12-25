import { useTranslation } from 'react-i18next'
import { AppShell } from '@src/design-system/primitives/AppShell'

export default function CommitteePage() {
  const { t } = useTranslation()
  return (
    <AppShell
      header={<h1 className="text-lg font-semibold">{t('committee.title')}</h1>}
    >
      <p className="text-sm text-[var(--text-muted)]">{t('committee.stub')}</p>
    </AppShell>
  )
}
