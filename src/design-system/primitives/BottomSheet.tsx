import { AnimatePresence, motion, type PanInfo } from 'motion/react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { sheet as sheetMotion } from '@src/design-system/motion'
import { X } from 'lucide-react'

type BottomSheetProps = {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

const DISMISS_OFFSET = 96

export function BottomSheet({
  open,
  title,
  onClose,
  children,
}: BottomSheetProps) {
  const { t } = useTranslation()
  const closeLabel = t('a11y.close')
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > DISMISS_OFFSET || info.velocity.y > 600) onClose()
  }

  const overlay = (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            type="button"
            className="fixed inset-0 z-50 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-label={closeLabel}
            onClick={onClose}
          />
          <motion.div
            className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-[var(--shell-max)] sm:max-w-3xl"
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={sheetMotion}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.05, bottom: 0.35 }}
            onDragEnd={onDragEnd}
            style={{ paddingBottom: 'max(1rem, var(--safe-bottom))' }}
          >
            <div className="rounded-t-2xl bg-[var(--bg-surface)] px-4 pb-6 pt-3 shadow-xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--border-subtle)]" />
              <SheetHeader
                title={title}
                closeLabel={closeLabel}
                onClose={onClose}
              />
              <div className="max-h-[min(70dvh,32rem)] overflow-y-auto">
                {children}
              </div>
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  )

  if (typeof document === 'undefined') return overlay
  return createPortal(overlay, document.body)
}

function SheetHeader({
  title,
  closeLabel,
  onClose,
}: {
  title: string
  closeLabel: string
  onClose: () => void
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-2">
      <h2 className="text-base font-semibold">{title}</h2>
      <button
        type="button"
        className="flex min-h-[var(--tap-min)] min-w-[var(--tap-min)] items-center justify-center rounded-lg text-[var(--text-muted)]"
        onClick={onClose}
        aria-label={closeLabel}
      >
        <X className="size-5" />
      </button>
    </div>
  )
}
