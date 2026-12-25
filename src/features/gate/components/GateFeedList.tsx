import { AnimatePresence, motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { listStagger, listStaggerItem } from '@src/design-system/motion'
import type { GateEntry } from '@src/core/api/gateSchemas'
import { GateEntryCard } from '@src/features/shared/GateEntryCard'

export function GateFeedList({ entries }: { entries: GateEntry[] }) {
  const { t } = useTranslation()
  if (entries.length === 0) {
    return (
      <p className="text-sm text-[var(--text-muted)]">{t('gate.feedEmpty')}</p>
    )
  }
  return (
    <motion.ul
      className="flex flex-col gap-3"
      variants={listStagger}
      initial="hidden"
      animate="show"
    >
      <AnimatePresence initial={false}>
        {entries.map((entry) => (
          <motion.li
            key={entry.id}
            variants={listStaggerItem}
            layout
            exit={{ opacity: 0, transform: 'translateY(-8px)' }}
          >
            <GateEntryCard entry={entry} />
          </motion.li>
        ))}
      </AnimatePresence>
    </motion.ul>
  )
}
