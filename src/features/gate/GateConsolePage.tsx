import { Plus, Shield, ListOrdered, KeyRound } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppShell } from '@src/design-system/primitives/AppShell'
import { BottomNav } from '@src/design-system/primitives/BottomNav'
import { OfflineBanner } from '@src/design-system/primitives/OfflineBanner'
import type { GateEntry } from '@src/core/api/gateSchemas'
import { useOnline } from '@src/app/hooks/useOnline'
import { useQueueDepth } from '@src/app/hooks/useQueueDepth'
import { useAppServices } from '@src/app/services/useAppServices'
import { GateFeedList } from '@src/features/gate/components/GateFeedList'
import { OfflineQueuePanel } from '@src/features/gate/components/OfflineQueuePanel'
import { QuickEntrySheet } from '@src/features/gate/components/QuickEntrySheet'
import { VerifyOtpPanel } from '@src/features/gate/components/VerifyOtpPanel'

export default function GateConsolePage() {
  const { t } = useTranslation()
  const { gate } = useAppServices()
  const online = useOnline()
  const queueDepth = useQueueDepth()
  const [tab, setTab] = useState('feed')
  const [sheetOpen, setSheetOpen] = useState(false)
  const [entries, setEntries] = useState<GateEntry[]>([])

  useEffect(() => gate.watchOnlineFlush(), [gate])

  const nav = useMemo(
    () => [
      { id: 'feed', label: t('nav.feed'), icon: Shield },
      { id: 'verify', label: t('nav.verify'), icon: KeyRound },
      {
        id: 'queue',
        label: t('nav.queue'),
        icon: ListOrdered,
        badge: queueDepth,
      },
    ],
    [t, queueDepth],
  )

  const onLogged = (entry: GateEntry) => {
    setEntries((prev) => [entry, ...prev])
    setTab('feed')
  }

  return (
    <>
      <AppShell
        banner={<OfflineBanner offline={!online} />}
        header={<h1 className="text-lg font-semibold">{t('nav.gate')}</h1>}
        footer={
          <BottomNav
            items={nav}
            activeId={tab}
            fabIcon={Plus}
            fabLabel={t('nav.quickEntry')}
            onSelect={setTab}
            onFab={() => setSheetOpen(true)}
          />
        }
      >
        {tab === 'feed' ? <GateFeedList entries={entries} /> : null}
        {tab === 'verify' ? <VerifyOtpPanel /> : null}
        {tab === 'queue' ? <OfflineQueuePanel /> : null}
      </AppShell>
      <QuickEntrySheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onLogged={onLogged}
      />
    </>
  )
}
