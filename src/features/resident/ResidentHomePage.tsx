import { Bell, Home, IdCard, Newspaper } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppShell } from '@src/design-system/primitives/AppShell'
import { BottomNav } from '@src/design-system/primitives/BottomNav'
import { OfflineBanner } from '@src/design-system/primitives/OfflineBanner'
import { useOnline } from '@src/app/hooks/useOnline'
import { GateAlertsTab } from '@src/features/resident/components/GateAlertsTab'
import { ResidentOverview } from '@src/features/resident/home/ResidentOverview'
import { NoticesTab } from '@src/features/resident/notices/NoticesTab'
import { PassesTab } from '@src/features/resident/passes/PassesTab'

export default function ResidentHomePage() {
  const { t } = useTranslation()
  const online = useOnline()
  const [tab, setTab] = useState('home')
  const [badge, setBadge] = useState(0)
  const [toast, setToast] = useState(false)
  const showToast = () => {
    setToast(true)
    window.setTimeout(() => setToast(false), 2000)
  }

  const items = useMemo(
    () => [
      { id: 'home', label: t('nav.home'), icon: Home },
      { id: 'alerts', label: t('nav.alerts'), icon: Bell, badge },
      { id: 'passes', label: t('nav.passes'), icon: IdCard },
      { id: 'notices', label: t('nav.notices'), icon: Newspaper },
    ],
    [t, badge],
  )

  return (
    <AppShell
      banner={<OfflineBanner offline={!online} />}
      header={<h1 className="text-lg font-semibold">{t('app.name')}</h1>}
      footer={
        <BottomNav
          items={items}
          activeId={tab}
          showFab={false}
          onSelect={setTab}
        />
      }
    >
      {toast ? (
        <p className="mb-3 rounded-xl bg-[var(--success)] px-3 py-2 text-sm text-[var(--bg-canvas)]">
          {t('resident.decisionOk')}
        </p>
      ) : null}
      {tab === 'home' ? (
        <ResidentOverview
          active={tab === 'home'}
          onNavigate={setTab}
          onPendingCount={setBadge}
          onToast={showToast}
        />
      ) : null}
      {tab === 'alerts' ? (
        <GateAlertsTab
          active={tab === 'alerts'}
          onPendingCount={setBadge}
          onToast={showToast}
        />
      ) : null}
      {tab === 'passes' ? <PassesTab active={tab === 'passes'} /> : null}
      {tab === 'notices' ? <NoticesTab active={tab === 'notices'} /> : null}
    </AppShell>
  )
}
