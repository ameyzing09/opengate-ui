import { motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

type SpotlightHeaderProps = {
  urgent: boolean
  index: number
  total: number
  onPrev: () => void
  onNext: () => void
  onViewAll: () => void
}

export function PendingGateSpotlightHeader({
  urgent,
  index,
  total,
  onPrev,
  onNext,
  onViewAll,
}: SpotlightHeaderProps) {
  const { t } = useTranslation()
  const reduceMotion = useReducedMotion()
  return (
    <div className="relative flex min-w-0 items-center gap-2">
      <span className="inline-flex min-w-0 flex-1 items-center gap-2 text-sm font-semibold">
        <LiveDot urgent={urgent} pulse={!reduceMotion} />
        <span className="truncate">
          {urgent
            ? t('resident.childSecurityAlert')
            : t('resident.actionNeededAtGate')}
        </span>
      </span>
      {total > 1 ? (
        <div className="flex shrink-0 items-center gap-0.5 tabular-nums">
          <PagerBtn
            label={t('resident.spotlightPrev')}
            onClick={onPrev}
            disabled={index === 0}
          >
            <ChevronLeft className="size-5" aria-hidden />
          </PagerBtn>
          <span className="min-w-[2.75rem] text-center text-xs font-semibold">
            {index + 1} / {total}
          </span>
          <PagerBtn
            label={t('resident.spotlightNext')}
            onClick={onNext}
            disabled={index >= total - 1}
          >
            <ChevronRight className="size-5" aria-hidden />
          </PagerBtn>
        </div>
      ) : null}
      <button
        type="button"
        className="min-h-[var(--touch-target)] shrink-0 px-1 text-sm font-semibold text-[var(--accent)]"
        onClick={onViewAll}
      >
        {t('resident.viewAllAlerts')}
      </button>
    </div>
  )
}

function LiveDot({ urgent, pulse }: { urgent: boolean; pulse: boolean }) {
  const tone = urgent ? 'bg-[var(--danger)]' : 'bg-[var(--accent)]'
  if (!pulse) {
    return (
      <span aria-hidden className={`size-2 shrink-0 rounded-full ${tone}`} />
    )
  }
  return (
    <motion.span
      aria-hidden
      className={`size-2 shrink-0 rounded-full ${tone}`}
      animate={{ opacity: [1, 0.35, 1] }}
      transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
    />
  )
}

function PagerBtn({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      className="inline-flex min-h-[var(--touch-target)] min-w-[var(--touch-target)] items-center justify-center rounded-full disabled:opacity-40"
      onClick={onClick}
    >
      {children}
    </button>
  )
}
