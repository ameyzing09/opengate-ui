import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { snappy } from '@src/design-system/motion'

export type NoticeSection = 'circulars' | 'polls'

const SEGMENT_ID = 'notice-poll-segment'

type NoticePollSegmentProps = {
  value: NoticeSection
  onChange: (value: NoticeSection) => void
}

export function NoticePollSegment({ value, onChange }: NoticePollSegmentProps) {
  const { t } = useTranslation()
  const tabs: { id: NoticeSection; label: string }[] = [
    { id: 'circulars', label: t('notices.circulars') },
    { id: 'polls', label: t('notices.polls') },
  ]
  return (
    <div
      className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--bg-elevated)] p-1"
      role="tablist"
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={value === tab.id}
          className="relative min-h-[var(--touch-target)] rounded-lg text-sm font-semibold"
          onClick={() => onChange(tab.id)}
        >
          {value === tab.id ? (
            <motion.span
              layoutId={SEGMENT_ID}
              transition={snappy}
              className="absolute inset-0 rounded-lg bg-[var(--bg-surface)]"
            />
          ) : null}
          <span className="relative z-10">{tab.label}</span>
        </button>
      ))}
    </div>
  )
}
