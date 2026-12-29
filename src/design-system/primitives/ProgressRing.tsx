import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import { reveal } from '@src/design-system/motion'

export type RingTone =
  'accent' | 'warm' | 'sky' | 'success' | 'warning' | 'danger'

const toneClass: Record<RingTone, string> = {
  accent: 'stroke-[var(--accent)]',
  sky: 'stroke-[var(--chart-sky)]',
  warm: 'stroke-[var(--accent-warm)]',
  success: 'stroke-[var(--success)]',
  warning: 'stroke-[var(--warning)]',
  danger: 'stroke-[var(--danger)]',
}

type ProgressRingProps = {
  /** Progress from 0 to 100. */
  value: number
  /** Localized accessible name. */
  label: string
  tone?: RingTone
  /** Stroke width in viewBox units (0–100). */
  thickness?: number
  className?: string
  children?: ReactNode
}

export function ProgressRing({
  value,
  label,
  tone = 'accent',
  thickness = 10,
  className = 'size-24',
  children,
}: ProgressRingProps) {
  const reduceMotion = useReducedMotion()
  const percent = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0
  const radius = 50 - thickness / 2

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      className={`relative inline-grid shrink-0 place-items-center ${className}`}
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        strokeWidth={thickness}
        className="absolute inset-0 size-full -rotate-90"
        aria-hidden
      >
        <circle
          cx="50"
          cy="50"
          r={radius}
          className="stroke-[var(--bg-track)]"
        />
      </svg>
      {percent > 0 ? (
        <motion.svg
          viewBox="0 0 100 100"
          fill="none"
          strokeWidth={thickness}
          className="absolute inset-0 size-full"
          initial={reduceMotion ? false : { opacity: 0, rotate: -150 }}
          animate={{ opacity: 1, rotate: -90 }}
          transition={reveal}
          aria-hidden
        >
          <circle
            cx="50"
            cy="50"
            r={radius}
            pathLength={100}
            strokeDasharray={`${percent} 100`}
            strokeLinecap="round"
            className={toneClass[tone]}
          />
        </motion.svg>
      ) : null}
      {children ? (
        <div className="relative text-center leading-tight tabular-nums">
          {children}
        </div>
      ) : null}
    </div>
  )
}
