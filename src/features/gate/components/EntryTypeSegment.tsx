import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { snappy } from '@src/design-system/motion'
import type { components } from '@src/generated/api-types'

type EntryType = components['schemas']['CreateGateEntryDto']['entryType']

const TYPES: EntryType[] = ['VISITOR', 'DELIVERY', 'DAILY_HELP', 'CHILD_EXIT']

type EntryTypeSegmentProps = {
  value: EntryType
  onChange: (value: EntryType) => void
}

const SEGMENT_ID = 'quick-entry-type'

export function EntryTypeSegment({ value, onChange }: EntryTypeSegmentProps) {
  const { t } = useTranslation()
  return (
    <div
      className="grid grid-cols-2 gap-2 rounded-xl bg-[var(--bg-elevated)] p-1"
      role="tablist"
    >
      {TYPES.map((type) => (
        <SegmentBtn
          key={type}
          active={value === type}
          label={t(`entryType.${type}`)}
          danger={type === 'CHILD_EXIT'}
          onClick={() => onChange(type)}
        />
      ))}
    </div>
  )
}

function SegmentBtn({
  active,
  label,
  danger,
  onClick,
}: {
  active: boolean
  label: string
  danger: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      className={`relative min-h-[var(--touch-target)] rounded-lg px-2 text-xs font-semibold ${
        danger ? 'text-[var(--danger)]' : ''
      }`}
      onClick={onClick}
    >
      {active ? (
        <motion.span
          layoutId={SEGMENT_ID}
          transition={snappy}
          className="absolute inset-0 rounded-lg bg-[var(--bg-surface)] shadow-sm"
        />
      ) : null}
      <span className="relative z-10">{label}</span>
    </button>
  )
}
