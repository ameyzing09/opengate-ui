import { useTranslation } from 'react-i18next'
import { AppShell } from '@src/design-system/primitives/AppShell'

export default function ProductionStub() {
  const { t } = useTranslation()
  return (
    <AppShell
      header={<h1 className="text-lg font-semibold">{t('app.name')}</h1>}
    >
      <p className="text-sm text-[var(--text-muted)]">{t('app.comingSoon')}</p>
    </AppShell>
  )
}
