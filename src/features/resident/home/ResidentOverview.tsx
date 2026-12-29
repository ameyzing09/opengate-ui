import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { DailyHelpTodayStrip } from '@src/features/resident/home/DailyHelpTodayStrip'
import { HomeQuickActionsGrid } from '@src/features/resident/home/HomeQuickActionsGrid'
import {
  HomeStatusCard,
  type HomeCounts,
} from '@src/features/resident/home/HomeStatusCard'
import { ResidentVehiclesSheet } from '@src/features/resident/vehicles/ResidentVehiclesSheet'
import { SkeletonCard } from '@src/design-system/primitives/Skeleton'
import { PendingGateSpotlight } from '@src/features/resident/PendingGateSpotlight'

type ResidentOverviewProps = {
  active: boolean
  onNavigate: (tab: string) => void
  onPendingCount: (n: number) => void
  onToast: () => void
}

export function ResidentOverview({
  active,
  onNavigate,
  onPendingCount,
  onToast,
}: ResidentOverviewProps) {
  const { t } = useTranslation()
  const { gate, passes, notices } = useAppServices()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [counts, setCounts] = useState<HomeCounts>({
    alerts: 0,
    passes: 0,
    unread: 0,
    read: 0,
  })
  const [vehiclesOpen, setVehiclesOpen] = useState(false)
  const refresh = useCallback(async () => {
    if (!active) return
    try {
      const [pending, passList, noticePage] = await Promise.all([
        gate.listPending(),
        passes.list(),
        notices.list(1, 50),
      ])
      const activePasses = passList.filter((p) =>
        ['ACTIVE', 'UPCOMING'].includes(p.status),
      ).length
      const unread = noticePage.items.filter((n) => !n.hasRead).length
      setCounts({
        alerts: pending.length,
        passes: activePasses,
        unread,
        read: noticePage.items.length - unread,
      })
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, gate, passes, notices])

  useVisibilityPoll(active, 8000, refresh)

  if (loading) return <SkeletonCard />
  if (error) {
    return (
      <InlineAlert
        message={error}
        onRetry={() => {
          setLoading(true)
          void refresh()
        }}
      />
    )
  }

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-bold tracking-tight">
        {t('resident.homeWelcome')}
      </h2>
      <PendingGateSpotlight
        active={active}
        onPendingCount={onPendingCount}
        onToast={onToast}
        onCountsRefresh={() => void refresh()}
        onViewAll={() => onNavigate('alerts')}
      />
      <HomeStatusCard counts={counts} onNavigate={onNavigate} />
      <DailyHelpTodayStrip active={active} />
      <HomeQuickActionsGrid onVehicles={() => setVehiclesOpen(true)} />
      <ResidentVehiclesSheet
        open={vehiclesOpen}
        onClose={() => setVehiclesOpen(false)}
      />
    </section>
  )
}
