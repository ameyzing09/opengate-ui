import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { snappy } from '@src/design-system/motion'
import type { ValidityPreset } from '@src/features/resident/passes/guestPassValidity'

const PRESETS: ValidityPreset[] = ['2h', '6h', '24h', 'CUSTOM']
const CHIP_LAYOUT = 'pass-validity'

type ValidityChipsProps = {
  value: ValidityPreset
  onChange: (value: ValidityPreset) => void
}

export function ValidityChips({ value, onChange }: ValidityChipsProps) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-wrap gap-2">
      {PRESETS.map((preset) => (
        <Chip
          key={preset}
          active={value === preset}
          label={t(`passes.validity.${preset}`)}
          onClick={() => onChange(preset)}
        />
      ))}
    </div>
  )
}

function Chip({
  active,
  label,
  onClick,
}: {
  active: boolean
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      className="relative min-h-[var(--touch-target)] rounded-xl px-3 text-sm font-semibold"
      onClick={onClick}
    >
      {active ? (
        <motion.span
          layoutId={CHIP_LAYOUT}
          transition={snappy}
          className="absolute inset-0 rounded-xl bg-[var(--accent)]"
        />
      ) : null}
      <span
        className={`relative z-10 ${active ? 'text-[var(--bg-canvas)]' : 'text-[var(--text-primary)]'}`}
      >
        {label}
      </span>
    </button>
  )
}
