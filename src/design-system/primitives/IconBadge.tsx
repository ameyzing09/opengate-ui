import type { LucideIcon } from 'lucide-react'

export type IconBadgeTone =
  'teal' | 'peach' | 'sky' | 'amber' | 'rose' | 'neutral'

const toneClass: Record<IconBadgeTone, string> = {
  teal: 'bg-[var(--tint-teal-bg)] text-[var(--tint-teal-fg)]',
  peach: 'bg-[var(--tint-peach-bg)] text-[var(--tint-peach-fg)]',
  sky: 'bg-[var(--tint-sky-bg)] text-[var(--tint-sky-fg)]',
  amber: 'bg-[var(--tint-amber-bg)] text-[var(--tint-amber-fg)]',
  rose: 'bg-[var(--tint-rose-bg)] text-[var(--tint-rose-fg)]',
  neutral: 'bg-[var(--badge-neutral-bg)] text-[var(--badge-neutral-fg)]',
}

const sizeClass = {
  sm: { box: 'size-9 rounded-lg', icon: 'size-4.5' },
  md: { box: 'size-11 rounded-xl', icon: 'size-5' },
}

type IconBadgeProps = {
  icon: LucideIcon
  tone?: IconBadgeTone
  size?: 'sm' | 'md'
}

/** Decorative pastel anchor; adjacent text carries the meaning. */
export function IconBadge({
  icon: Icon,
  tone = 'neutral',
  size = 'md',
}: IconBadgeProps) {
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center ${sizeClass[size].box} ${toneClass[tone]}`}
    >
      <Icon className={sizeClass[size].icon} strokeWidth={2} />
    </span>
  )
}
