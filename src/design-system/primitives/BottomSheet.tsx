import {
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from 'motion/react'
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

const DISMISS_OFFSET = 110
const DISMISS_VELOCITY = 400
const SCRUB_DISTANCE = 320

export function BottomSheet({ open, ...panel }: BottomSheetProps) {
  const overlay = (
    <AnimatePresence>
      {open ? <SheetOverlay key="sheet" {...panel} /> : null}
    </AnimatePresence>
  )

  if (typeof document === 'undefined') return overlay
  return createPortal(overlay, document.body)
}

/** Mounted per opening so the drag offset always starts at rest. */
function SheetOverlay({
  title,
  onClose,
  children,
  headerAppend,
  footer,
}: Omit<BottomSheetProps, 'open'>) {
  const { t } = useTranslation()
  const closeLabel = t('a11y.close')
  const dragY = useMotionValue(0)
  const backdropOpacity = useTransform(dragY, [0, SCRUB_DISTANCE], [1, 0.25])

  const onDragEnd = (_: unknown, { velocity, offset }: PanInfo) => {
    if (velocity.y > DISMISS_VELOCITY || offset.y > DISMISS_OFFSET) onClose()
  }

  const shellClass = [
    'sheet-shell flex max-h-[var(--sheet-max-h)] flex-col rounded-t-2xl bg-[var(--bg-elevated)] px-4 pt-3 text-[var(--text-primary)] [box-shadow:var(--shadow-sheet)]',
    footer ? '' : 'pb-[max(1.5rem,env(safe-area-inset-bottom))]',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <>
      <motion.div
        className="fixed inset-0 z-50"
        style={{ opacity: backdropOpacity }}
      >
        {/* Class list is a stable E2E hook. */}
        <motion.button
          type="button"
          className="fixed inset-0 z-50 bg-black/40"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          aria-label={closeLabel}
          onClick={onClose}
        />
      </motion.div>
      <motion.div
        className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-w-[var(--shell-max)] flex-col sm:max-w-3xl"
        initial={{ opacity: 0, y: '100%' }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: '100%' }}
        transition={sheetMotion}
      >
        <motion.div
          className={shellClass}
          style={{ y: dragY }}
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0.04, bottom: 1 }}
          dragTransition={{ bounceStiffness: 440, bounceDamping: 40 }}
          onDragEnd={onDragEnd}
        >
          <div className="mx-auto mb-2 h-1.5 w-10 shrink-0 rounded-full bg-[var(--bg-handle)]" />
          <SheetHeader
            title={title}
            closeLabel={closeLabel}
            onClose={onClose}
          />
          {headerAppend ? (
            <div className="shrink-0 pb-4">{headerAppend}</div>
          ) : null}
          <div className="-mx-4 min-h-0 flex-1 overflow-y-auto px-4 pt-1 pb-2">
            {children}
          </div>
          {footer ? <SheetFooter>{footer}</SheetFooter> : null}
        </motion.div>
      </motion.div>
    </>
  )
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
    <div className="mb-2 flex shrink-0 items-center justify-between gap-3">
      <h2 className="text-lg leading-tight font-bold tracking-tight">
        {title}
      </h2>
      <button
        type="button"
        className="flex min-h-[var(--touch-target)] min-w-[var(--touch-target)] shrink-0 items-center justify-center rounded-full bg-[var(--bg-track)] text-[var(--text-muted)]"
        onClick={onClose}
        aria-label={closeLabel}
      >
        <X className="size-5" />
      </button>
    </div>
  )
}
