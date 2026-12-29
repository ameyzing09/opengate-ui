import { Plus, Shield, ListOrdered, KeyRound, Wrench } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppShell } from '@src/design-system/primitives/AppShell'
import { BottomNav } from '@src/design-system/primitives/BottomNav'
import { OfflineBanner } from '@src/design-system/primitives/OfflineBanner'
import { useOnline } from '@src/app/hooks/useOnline'
import { useQueueDepth } from '@src/app/hooks/useQueueDepth'
import { GateFeedList } from '@src/features/gate/components/GateFeedList'
import { OfflineQueuePanel } from '@src/features/gate/components/OfflineQueuePanel'
import { QuickEntrySheet } from '@src/features/gate/components/QuickEntrySheet'
import { GuardToolsPanel } from '@src/features/gate/components/GuardToolsPanel'
import { VerifyOtpPanel } from '@src/features/gate/components/VerifyOtpPanel'
import { useGateFeed } from '@src/features/gate/hooks/useGateFeed'
import { useAppServices } from '@src/app/services/useAppServices'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

export default function GateConsolePage() {
  const { t } = useTranslation()
  const { gate } = useAppServices()
  const online = useOnline()
  const queueDepth = useQueueDepth()
  const [tab, setTab] = useState('feed')
  const [sheetOpen, setSheetOpen] = useState(false)
  const feed = useGateFeed(tab === 'feed')

  useEffect(() => gate.watchOnlineFlush(), [gate])

  const nav = useMemo(
    () => [
      { id: 'feed', label: t('nav.feed'), icon: Shield },
      { id: 'verify', label: t('nav.verify'), icon: KeyRound },
      { id: 'tools', label: t('nav.tools'), icon: Wrench },
      {
        id: 'queue',
        label: t('nav.queue'),
        icon: ListOrdered,
        badge: queueDepth,
      },
    ],
    [t, queueDepth],
  )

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
        {tab === 'feed' ? (
          <GateFeedTab
            loading={feed.loading}
            error={feed.error}
            entries={feed.entries}
            onRetry={() => void feed.refresh()}
          />
        ) : null}
        {tab === 'verify' ? <VerifyOtpPanel /> : null}
        {tab === 'tools' ? <GuardToolsPanel active={tab === 'tools'} /> : null}
        {tab === 'queue' ? (
          <OfflineQueuePanel onSynced={() => void feed.refresh()} />
        ) : null}
      </AppShell>
      <QuickEntrySheet
        key={sheetOpen ? 'quick-open' : 'quick-closed'}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onLogged={(entry) => {
          feed.prepend(entry)
          setTab('feed')
        }}
      />
    </>
  )
}

function GateFeedTab({
  loading,
  error,
  entries,
  onRetry,
}: {
  loading: boolean
  error: string | null
  entries: Parameters<typeof GateFeedList>[0]['entries']
  onRetry: () => void
}) {
  if (loading) return <SkeletonList variant="card" />
  if (error) return <InlineAlert message={error} onRetry={onRetry} />
  return <GateFeedList entries={entries} />
}
