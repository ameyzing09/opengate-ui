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
  const renderTab = (item: BottomNavItem) => (
    <NavTab
      key={item.id}
      item={item}
      active={item.id === activeId}
      onSelect={onSelect}
    />
  )

  return (
    <nav
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3"
      style={{ paddingBottom: 'max(0.75rem, var(--safe-bottom))' }}
      aria-label={t('a11y.primaryNav')}
    >
      <div
        className={`pointer-events-auto mx-auto grid max-w-[var(--shell-max)] ${cols} items-stretch gap-0.5 rounded-[1.75rem] bg-[var(--bg-glass)] p-1.5 [box-shadow:var(--shadow-dock)] backdrop-blur-md sm:max-w-lg`}
      >
        {showFab ? (
          <>
            {left.map(renderTab)}
            {FabIcon && onFab ? (
              <FabButton icon={FabIcon} label={fabLabel} onFab={onFab} />
            ) : null}
            {right.map(renderTab)}
          </>
        ) : (
          tabs.map(renderTab)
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
      className={`relative flex min-h-[var(--touch-target)] min-w-[var(--touch-target)] flex-col items-center justify-center gap-1 rounded-[var(--radius-card)] px-0.5 py-1.5 text-center text-[0.6875rem] leading-tight font-semibold ${
        active ? 'text-[var(--accent-ink)]' : 'text-[var(--text-muted)]'
      }`}
      onClick={() => onSelect(item.id)}
      aria-current={active ? 'page' : undefined}
      aria-label={
        item.badge && item.badge > 0
          ? `${item.label} (${item.badge > 9 ? '9+' : item.badge})`
          : item.label
      }
    >
      {active ? (
        <motion.span
          layoutId={NAV_LAYOUT_ID}
          transition={snappy}
          className="absolute inset-0 rounded-[var(--radius-card)] bg-[var(--badge-accent-bg)]"
        />
      ) : null}
      <motion.span
        className="relative z-10 inline-flex"
        initial={false}
        animate={{ y: active ? -1.5 : 0 }}
        transition={snappy}
      >
        <Icon className="size-5" strokeWidth={active ? 2.4 : 2} aria-hidden />
        {item.badge && item.badge > 0 ? (
          <motion.span
            aria-hidden
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={snappy}
            className="absolute -top-1 -right-2 min-w-4 rounded-full bg-[var(--danger)] px-1 text-[0.625rem] leading-4 font-bold text-[var(--text-on-accent)] tabular-nums"
          >
            {item.badge > 9 ? '9+' : item.badge}
          </motion.span>
        ) : null}
      </motion.span>
      <span className="relative z-10" aria-hidden>
        {item.label}
      </span>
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
    <div className="flex items-center justify-center">
      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        transition={snappy}
        className="-mt-7 flex size-14 min-h-[var(--touch-target)] min-w-[var(--touch-target)] items-center justify-center rounded-full bg-[var(--accent)] text-[var(--text-on-accent)] [box-shadow:var(--shadow-fab)]"
        onClick={onFab}
        aria-label={label}
      >
        <Icon className="size-6" strokeWidth={2.4} aria-hidden />
      </motion.button>
    </div>
  )
}
