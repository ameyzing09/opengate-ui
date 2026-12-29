import { motion } from 'motion/react'
import { useId } from 'react'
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
  const layoutId = `segment-pill-${useId()}`

  return (
    <div
      className="flex gap-1 rounded-[1.625rem] bg-[var(--bg-track)] p-1"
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
            whileTap={{ scale: 0.97 }}
            transition={snappy}
            className={`relative min-h-[var(--touch-target)] flex-1 rounded-full px-1 text-sm leading-tight font-semibold ${
              active ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
            }`}
            onClick={() => onChange(opt.id)}
          >
            {active ? (
              <motion.span
                layoutId={layoutId}
                transition={snappy}
                aria-hidden
                className="absolute inset-0 rounded-full bg-[var(--bg-pill)] [box-shadow:var(--shadow-control)]"
              />
            ) : null}
            <span className="relative">{opt.label}</span>
          </motion.button>
        )
      })}
    </div>
  )
}
