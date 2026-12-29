import { motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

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
    <div className="relative flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      <span className="inline-flex items-center gap-2 text-sm font-semibold">
        <LiveDot urgent={urgent} pulse={!reduceMotion} />
        {urgent
          ? t('resident.childSecurityAlert')
          : t('resident.actionNeededAtGate')}
      </span>
      <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
        {total > 1 ? (
          <div className="flex items-center gap-1 tabular-nums">
            <PagerBtn
              label={t('resident.spotlightPrev')}
              onClick={onPrev}
              disabled={index === 0}
            >
              <ChevronLeft className="size-5" aria-hidden />
            </PagerBtn>
            <span className="min-w-[3.5rem] text-center text-xs font-semibold">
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
        <TactileButton
          variant="ghost"
          className="min-h-[var(--touch-target)] shrink-0 text-sm"
          onClick={onViewAll}
        >
          {t('resident.viewAllAlerts')}
        </TactileButton>
      </div>
    </div>
  )
}

function LiveDot({ urgent, pulse }: { urgent: boolean; pulse: boolean }) {
  const tone = urgent ? 'bg-[var(--danger)]' : 'bg-[var(--accent)]'
  if (!pulse) {
    return <span aria-hidden className={`size-2 rounded-full ${tone}`} />
  }
  return (
    <motion.span
      aria-hidden
      className={`size-2 rounded-full ${tone}`}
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
