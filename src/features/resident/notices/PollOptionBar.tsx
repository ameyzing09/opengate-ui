import { motion } from 'motion/react'
import { snappy } from '@src/design-system/motion'

type PollOptionBarProps = {
  label: string
  pct: number
  selected: boolean
  disabled: boolean
  onVote: () => void
}

export function PollOptionBar({
  label,
  pct,
  selected,
  disabled,
  onVote,
}: PollOptionBarProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={`relative min-h-[var(--touch-target)] w-full overflow-hidden rounded-xl border px-3 text-left text-sm font-semibold ${
        selected ? 'border-[var(--accent)]' : 'border-[var(--border-subtle)]'
      }`}
      onClick={onVote}
    >
      <motion.span
        className="absolute inset-y-0 left-0 w-full origin-left bg-[var(--bg-elevated)]"
        initial={false}
        animate={{ scaleX: pct / 100 }}
        transition={snappy}
        aria-hidden
      />
      <span className="relative z-10 flex w-full justify-between gap-2">
        <span>{label}</span>
        <span>{pct}%</span>
      </span>
    </button>
  )
}
