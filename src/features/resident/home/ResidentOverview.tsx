import { useCallback, useState } from 'react'
import { Car, Home, IndianRupee, Wrench } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { LoadingLine } from '@src/features/shared/LoadingLine'
import { DailyHelpTodayStrip } from '@src/features/resident/home/DailyHelpTodayStrip'
import { ResidentVehiclesSheet } from '@src/features/resident/vehicles/ResidentVehiclesSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type ResidentOverviewProps = {
  active: boolean
  onNavigate: (tab: string) => void
}

export function ResidentOverview({
  active,
  onNavigate,
}: ResidentOverviewProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { gate, passes, notices } = useAppServices()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [counts, setCounts] = useState({ alerts: 0, passes: 0, unread: 0 })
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
      setCounts({
        alerts: pending.length,
        passes: activePasses,
        unread: noticePage.items.filter((n) => !n.hasRead).length,
      })
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, gate, passes, notices])

  useVisibilityPoll(active, 8000, refresh)

  if (loading) return <LoadingLine />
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

  const cards = [
    { id: 'alerts', label: t('home.cardAlerts'), count: counts.alerts },
    { id: 'passes', label: t('home.cardPasses'), count: counts.passes },
    { id: 'notices', label: t('home.cardNotices'), count: counts.unread },
  ]

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-base font-semibold">{t('resident.homeWelcome')}</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            className="rounded-2xl bg-[var(--bg-surface)] p-4 text-left"
            onClick={() => onNavigate(card.id)}
          >
            <p className="text-2xl font-bold">{card.count}</p>
            <p className="text-sm text-[var(--text-muted)]">{card.label}</p>
          </button>
        ))}
      </div>
      <DailyHelpTodayStrip active={active} />
      <TactileButton variant="ghost" onClick={() => navigate('/home/my-flat')}>
        <Home className="size-4" aria-hidden />
        {t('flatKyc.title')}
      </TactileButton>
      <TactileButton variant="ghost" onClick={() => navigate('/home/services')}>
        <Wrench className="size-4" aria-hidden />
        {t('services.title')}
      </TactileButton>
      <TactileButton variant="ghost" onClick={() => navigate('/home/accounts')}>
        <IndianRupee className="size-4" aria-hidden />
        {t('accounts.title')}
      </TactileButton>
      <TactileButton variant="ghost" onClick={() => setVehiclesOpen(true)}>
        <Car className="size-4" aria-hidden />
        {t('vehicles.myFlatCta')}
      </TactileButton>
      <ResidentVehiclesSheet
        open={vehiclesOpen}
        onClose={() => setVehiclesOpen(false)}
      />
    </section>
  )
}
