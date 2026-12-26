import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { snappy } from '@src/design-system/motion'

export type ServicesSection = 'helpdesk' | 'amenities'

export function ServicesSegment({
  value,
  onChange,
}: {
  value: ServicesSection
  onChange: (s: ServicesSection) => void
}) {
  const { t } = useTranslation()
  const tabs: ServicesSection[] = ['helpdesk', 'amenities']
  return (
    <div
      className="flex gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1"
      role="tablist"
    >
      {tabs.map((id) => {
        const active = value === id
        return (
          <motion.button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            whileTap={{ scale: 0.98 }}
            transition={snappy}
            className={
              active
                ? 'min-h-[var(--tap-min)] flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-sm font-semibold text-[var(--text-primary)]'
                : 'min-h-[var(--tap-min)] flex-1 rounded-lg border border-transparent text-sm font-semibold text-[var(--text-muted)]'
            }
            onClick={() => onChange(id)}
          >
            {t(`services.segment.${id}`)}
          </motion.button>
        )
      })}
    </div>
  )
}
