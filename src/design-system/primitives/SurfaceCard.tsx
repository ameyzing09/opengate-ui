import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { snappy } from '@src/design-system/motion'

type SurfaceCardProps = {
  children: ReactNode
  interactive?: boolean
  /** Renders the card as a real button. */
  onClick?: () => void
  className?: string
}

const SURFACE =
  'rounded-[var(--radius-card)] bg-[var(--bg-surface)] p-4 text-[var(--text-primary)] [box-shadow:var(--shadow-card)]'

export function SurfaceCard({
  children,
  interactive = false,
  onClick,
  className = '',
}: SurfaceCardProps) {
  const classes = `${SURFACE} ${className}`.trim()
  if (onClick) {
    return (
      <motion.button
        type="button"
        whileTap={{ scale: 0.97 }}
        transition={snappy}
        onClick={onClick}
        className={`${classes} min-h-[var(--touch-target)] min-w-0 cursor-pointer text-left`}
      >
        {children}
      </motion.button>
    )
  }
  if (!interactive) return <div className={classes}>{children}</div>

  return (
    <motion.div
      whileTap={{ scale: 0.985 }}
      transition={snappy}
      className={`${classes} cursor-pointer`}
    >
      {children}
    </motion.div>
  )
}
