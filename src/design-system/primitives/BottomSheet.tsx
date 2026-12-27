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
  headerAppend?: ReactNode
  footer?: ReactNode
}

const DISMISS_OFFSET = 96

export function BottomSheet({
  open,
  title,
  onClose,
  children,
  headerAppend,
  footer,
}: BottomSheetProps) {
  const { t } = useTranslation()
  const closeLabel = t('a11y.close')
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > DISMISS_OFFSET || info.velocity.y > 600) onClose()
  }

  const shellClass = [
    'flex max-h-[var(--sheet-max-h)] flex-col rounded-t-2xl bg-[var(--bg-surface)] px-4 pt-3 shadow-xl',
    footer ? '' : 'pb-[max(1.5rem,env(safe-area-inset-bottom))]',
  ]
    .filter(Boolean)
    .join(' ')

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
            className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-w-[var(--shell-max)] flex-col sm:max-w-3xl"
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={sheetMotion}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.05, bottom: 0.35 }}
            onDragEnd={onDragEnd}
          >
            <div className={shellClass}>
              <div className="mx-auto mb-3 h-1 w-10 shrink-0 rounded-full bg-[var(--border-subtle)]" />
              <SheetHeader
                title={title}
                closeLabel={closeLabel}
                onClose={onClose}
              />
              {headerAppend ? (
                <div className="shrink-0 pb-4">{headerAppend}</div>
              ) : null}
              <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
              {footer ? <SheetFooter>{footer}</SheetFooter> : null}
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  )

  if (typeof document === 'undefined') return overlay
  return createPortal(overlay, document.body)
}

function SheetFooter({ children }: { children: ReactNode }) {
  return (
    <div className="shrink-0 border-t border-[var(--border-subtle)] pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
      {children}
    </div>
  )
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
    <div className="mb-4 flex shrink-0 items-center justify-between gap-2">
      <h2 className="text-base font-semibold">{title}</h2>
      <button
        type="button"
        className="flex min-h-[var(--touch-target)] min-w-[var(--touch-target)] items-center justify-center rounded-lg text-[var(--text-muted)]"
        onClick={onClose}
        aria-label={closeLabel}
      >
        <X className="size-5" />
      </button>
    </div>
  )
}
