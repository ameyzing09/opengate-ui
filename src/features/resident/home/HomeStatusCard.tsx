import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { snappy } from '@src/design-system/motion'
import { ProgressRing } from '@src/design-system/primitives/ProgressRing'
import { SurfaceCard } from '@src/design-system/primitives/SurfaceCard'

export type HomeCounts = {
  alerts: number
  passes: number
  unread: number
  read: number
}

type Props = { counts: HomeCounts; onNavigate: (tab: string) => void }

export function HomeStatusCard({ counts, onNavigate }: Props) {
  const { t } = useTranslation()
  const rows = [
    { id: 'alerts', label: t('home.cardAlerts'), count: counts.alerts },
    { id: 'passes', label: t('home.cardPasses'), count: counts.passes },
    { id: 'notices', label: t('home.cardNotices'), count: counts.unread },
  ]
  return (
    <SurfaceCard className="flex items-center gap-4">
      <StatusRing counts={counts} />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        {rows.map((row) => (
          <motion.button
            key={row.id}
            type="button"
            whileTap={{ scale: 0.97 }}
            transition={snappy}
            onClick={() => onNavigate(row.id)}
            className="flex min-h-[var(--touch-target)] items-center justify-between gap-2 rounded-xl bg-[var(--bg-track)] px-3 py-1 text-left"
          >
            <span className="min-w-0 text-sm leading-tight text-[var(--text-muted)]">
              {row.label}
            </span>{' '}
            <span className="text-lg font-bold tabular-nums">{row.count}</span>
          </motion.button>
        ))}
      </div>
    </SurfaceCard>
  )
}

/** Share of attention items (notices + open gate alerts) already handled. */
function StatusRing({ counts }: { counts: HomeCounts }) {
  const { t } = useTranslation()
  const open = counts.alerts + counts.unread
  const percent =
    open === 0 ? 100 : Math.floor((counts.read / (counts.read + open)) * 100)
  return (
    <ProgressRing
      value={percent}
      label={t('home.statusRing')}
      tone={counts.alerts > 0 ? 'warm' : 'accent'}
      thickness={9}
      className="size-28"
    >
      <span className="block text-xl font-extrabold tracking-tight">
        {percent}%
      </span>
      <span className="mx-auto block max-w-18 text-xs font-medium text-[var(--text-muted)]">
        {open === 0 ? t('home.allClear') : t('home.toReview', { open })}
      </span>
    </ProgressRing>
  )
}
