import type { ReactNode } from 'react'

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger'

const toneClass: Record<BadgeTone, string> = {
  neutral: 'bg-[var(--badge-neutral-bg)] text-[var(--badge-neutral-fg)]',
  accent: 'bg-[var(--badge-accent-bg)] text-[var(--badge-accent-fg)]',
  success: 'bg-[var(--badge-success-bg)] text-[var(--badge-success-fg)]',
  warning: 'bg-[var(--badge-warning-bg)] text-[var(--badge-warning-fg)]',
  danger: 'bg-[var(--badge-danger-bg)] text-[var(--badge-danger-fg)]',
}

type BadgeProps = {
  tone?: BadgeTone
  children: ReactNode
  className?: string
}

export function Badge({
  tone = 'neutral',
  children,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${toneClass[tone]} ${className}`}
    >
      {children}
    </span>
  )
}
