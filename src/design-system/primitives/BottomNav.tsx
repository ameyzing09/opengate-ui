import { motion } from 'motion/react'
import type { LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { snappy } from '@src/design-system/motion'

export type BottomNavItem = {
  id: string
  label: string
  icon: LucideIcon
}

type BottomNavProps = {
  items: BottomNavItem[]
  activeId: string
  fabIcon: LucideIcon
  fabLabel: string
  onSelect: (id: string) => void
  onFab: () => void
}

const NAV_LAYOUT_ID = 'bottom-nav-indicator'

export function BottomNav({
  items,
  activeId,
  fabIcon: FabIcon,
  fabLabel,
  onSelect,
  onFab,
}: BottomNavProps) {
  const { t } = useTranslation()
  const tabs = items.slice(0, 4)
  const left = tabs.slice(0, 2)
  const right = tabs.slice(2, 4)

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]"
      style={{ paddingBottom: 'max(0.5rem, var(--safe-bottom))' }}
      aria-label={t('a11y.primaryNav')}
    >
      <div className="mx-auto grid max-w-[var(--shell-max)] grid-cols-5 items-end gap-1 px-2 pb-2 sm:max-w-3xl">
        {left.map((item) => (
          <NavTab
            key={item.id}
            item={item}
            active={item.id === activeId}
            onSelect={onSelect}
          />
        ))}
        <FabButton icon={FabIcon} label={fabLabel} onFab={onFab} />
        {right.map((item) => (
          <NavTab
            key={item.id}
            item={item}
            active={item.id === activeId}
            onSelect={onSelect}
          />
        ))}
      </div>
    </nav>
  )
}

function NavTab({
  item,
  active,
  onSelect,
}: {
  item: BottomNavItem
  active: boolean
  onSelect: (id: string) => void
}) {
  const Icon = item.icon
  return (
    <button
      type="button"
      className="relative flex min-h-[var(--tap-min)] min-w-[var(--tap-min)] flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] text-[var(--text-muted)]"
      onClick={() => onSelect(item.id)}
      aria-current={active ? 'page' : undefined}
    >
      {active ? (
        <motion.span
          layoutId={NAV_LAYOUT_ID}
          transition={snappy}
          className="absolute inset-1 rounded-lg bg-[var(--bg-elevated)]"
        />
      ) : null}
      <Icon className="relative z-10 size-5" aria-hidden />
      <span className="relative z-10">{item.label}</span>
    </button>
  )
}

function FabButton({
  icon: Icon,
  label,
  onFab,
}: {
  icon: LucideIcon
  label: string
  onFab: () => void
}) {
  return (
    <div className="flex justify-center pb-4">
      <motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        transition={snappy}
        className="-mt-6 flex size-14 min-h-[var(--tap-min)] min-w-[var(--tap-min)] items-center justify-center rounded-full bg-[var(--accent)] text-[var(--bg-canvas)] shadow-lg"
        onClick={onFab}
        aria-label={label}
      >
        <Icon className="size-6" aria-hidden />
      </motion.button>
    </div>
  )
}
