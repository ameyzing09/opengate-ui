import { motion } from 'motion/react'
import type { LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { snappy } from '@src/design-system/motion'

export type BottomNavItem = {
  id: string
  label: string
  icon: LucideIcon
  badge?: number
}

type BottomNavProps = {
  items: BottomNavItem[]
  activeId: string
  fabIcon?: LucideIcon
  fabLabel?: string
  showFab?: boolean
  onSelect: (id: string) => void
  onFab?: () => void
}

const NAV_LAYOUT_ID = 'bottom-nav-indicator'

export function BottomNav({
  items,
  activeId,
  fabIcon: FabIcon,
  fabLabel = '',
  showFab = true,
  onSelect,
  onFab,
}: BottomNavProps) {
  const { t } = useTranslation()
  const tabs = items.slice(0, 4)
  const left = tabs.slice(0, 2)
  const right = tabs.slice(2, 4)
  const cols = showFab ? 'grid-cols-5' : 'grid-cols-4'

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]"
      style={{ paddingBottom: 'max(0.5rem, var(--safe-bottom))' }}
      aria-label={t('a11y.primaryNav')}
    >
      <div
        className={`mx-auto grid max-w-[var(--shell-max)] ${cols} items-end gap-1 px-2 pb-2 sm:max-w-3xl`}
      >
        {showFab ? (
          <>
            {left.map((item) => (
              <NavTab
                key={item.id}
                item={item}
                active={item.id === activeId}
                onSelect={onSelect}
              />
            ))}
            {FabIcon && onFab ? (
              <FabButton icon={FabIcon} label={fabLabel} onFab={onFab} />
            ) : null}
            {right.map((item) => (
              <NavTab
                key={item.id}
                item={item}
                active={item.id === activeId}
                onSelect={onSelect}
              />
            ))}
          </>
        ) : (
          tabs.map((item) => (
            <NavTab
              key={item.id}
              item={item}
              active={item.id === activeId}
              onSelect={onSelect}
            />
          ))
        )}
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
      className="relative flex min-h-[var(--touch-target)] min-w-[var(--touch-target)] flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] text-[var(--text-muted)]"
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
      <span className="relative z-10 inline-flex">
        <Icon className="size-5" aria-hidden />
        {item.badge && item.badge > 0 ? (
          <motion.span
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={snappy}
            className="absolute -right-2 -top-1 min-w-4 rounded-full bg-[var(--danger)] px-1 text-[9px] font-bold text-[var(--bg-canvas)]"
          >
            {item.badge > 9 ? '9+' : item.badge}
          </motion.span>
        ) : null}
      </span>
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
        className="-mt-6 flex size-14 min-h-[var(--touch-target)] min-w-[var(--touch-target)] items-center justify-center rounded-full bg-[var(--accent)] text-[var(--bg-canvas)] shadow-lg"
        onClick={onFab}
        aria-label={label}
      >
        <Icon className="size-6" aria-hidden />
      </motion.button>
    </div>
  )
}
