import { motion } from 'motion/react'
import { snappy } from '@src/design-system/motion'

type SegmentedOption<T extends string> = {
  id: T
  label: string
}

type SegmentedControlProps<T extends string> = {
  value: T
  options: SegmentedOption<T>[]
  onChange: (next: T) => void
  'aria-label'?: string
}

export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  'aria-label': ariaLabel,
}: SegmentedControlProps<T>) {
  return (
    <div
      className="flex gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1"
      role="tablist"
      aria-label={ariaLabel}
    >
      {options.map((opt) => {
        const active = value === opt.id
        return (
          <motion.button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            whileTap={{ scale: 0.98 }}
            transition={snappy}
            className={
              active
                ? 'min-h-[var(--touch-target)] flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-sm font-semibold text-[var(--text-primary)]'
                : 'min-h-[var(--touch-target)] flex-1 rounded-lg border border-transparent text-sm font-semibold text-[var(--text-muted)]'
            }
            onClick={() => onChange(opt.id)}
          >
            {opt.label}
          </motion.button>
        )
      })}
    </div>
  )
}
