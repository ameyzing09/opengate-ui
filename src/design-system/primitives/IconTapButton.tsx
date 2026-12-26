import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { snappy } from '@src/design-system/motion'

type Props = {
  children: ReactNode
  'aria-label': string
  onClick?: () => void
  className?: string
}

export function IconTapButton({
  children,
  'aria-label': ariaLabel,
  onClick,
  className = '',
}: Props) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.97 }}
      transition={snappy}
      aria-label={ariaLabel}
      onClick={onClick}
      className={`inline-flex min-h-[var(--touch-target)] min-w-[var(--touch-target)] shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] ${className}`}
    >
      {children}
    </motion.button>
  )
}
