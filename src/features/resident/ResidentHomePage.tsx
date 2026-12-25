import { Bell, Home, IdCard, Newspaper } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppShell } from '@src/design-system/primitives/AppShell'
import { BottomNav } from '@src/design-system/primitives/BottomNav'
import { OfflineBanner } from '@src/design-system/primitives/OfflineBanner'
import { useOnline } from '@src/app/hooks/useOnline'
import { GateAlertsTab } from '@src/features/resident/components/GateAlertsTab'

export default function ResidentHomePage() {
  const { t } = useTranslation()
  const online = useOnline()
  const [tab, setTab] = useState('home')
  const [badge, setBadge] = useState(0)
  const [toast, setToast] = useState(false)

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
      {tab === 'home' ? <HomeTab /> : null}
      {tab === 'alerts' ? (
        <GateAlertsTab
          active={tab === 'alerts'}
          onPendingCount={setBadge}
          onToast={() => {
            setToast(true)
            window.setTimeout(() => setToast(false), 2000)
          }}
        />
      ) : null}
      {tab === 'passes' ? (
        <p className="text-sm text-[var(--text-muted)]">
          {t('resident.passesStub')}
        </p>
      ) : null}
      {tab === 'notices' ? (
        <p className="text-sm text-[var(--text-muted)]">
          {t('resident.noticesStub')}
        </p>
      ) : null}
    </AppShell>
  )
}

function HomeTab() {
  const { t } = useTranslation()
  return (
    <section className="flex flex-col gap-2 rounded-2xl bg-[var(--bg-surface)] p-4">
      <h2 className="text-base font-semibold">{t('resident.homeWelcome')}</h2>
      <p className="text-sm text-[var(--text-muted)]">
        {t('resident.homeHint')}
      </p>
    </section>
  )
}
