import { motion } from 'motion/react'
import { reveal, snappy } from '@src/design-system/motion'
import { AnimatedCheck } from '@src/design-system/primitives/AnimatedCheck'

const FILLS = [
  'bg-[var(--tint-teal-bg)]',
  'bg-[var(--tint-peach-bg)]',
  'bg-[var(--tint-sky-bg)]',
  'bg-[var(--tint-amber-bg)]',
]

type PollOptionBarProps = {
  label: string
  pct: number
  index: number
  selected: boolean
  disabled: boolean
  onVote: () => void
}

export function PollOptionBar({
  label,
  pct,
  index,
  selected,
  disabled,
  onVote,
}: PollOptionBarProps) {
  return (
    <motion.button
      type="button"
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={snappy}
      className="relative min-h-12 w-full overflow-hidden rounded-full bg-[var(--bg-track)] px-4 py-2 text-left text-sm font-semibold"
      onClick={onVote}
    >
      {/* Slide a full-width fill so its leading edge stays rounded. */}
      <motion.span
        className={`absolute inset-0 rounded-full ${FILLS[index % FILLS.length]}`}
        initial={{ x: '-100%' }}
        animate={{ x: `${pct - 100}%` }}
        transition={reveal}
        aria-hidden
      />
      {selected ? (
        <span
          aria-hidden
          className="absolute inset-0 rounded-full ring-2 ring-[var(--accent)] ring-inset"
        />
      ) : null}
      <span className="relative z-10 flex w-full items-center gap-2">
        <span className="min-w-0 break-words">{label}</span>
        {selected ? <AnimatedCheck className="size-5" /> : null}
        <span className="ml-auto pl-2 tabular-nums">{pct}%</span>
      </span>
    </motion.button>
  )
}
