import { motion, useReducedMotion } from 'motion/react'
import { checkDraw, snappy } from '@src/design-system/motion'

type AnimatedCheckProps = {
  /** Localized accessible name; omit when adjacent text explains the state. */
  label?: string
  className?: string
}

export function AnimatedCheck({
  label,
  className = 'size-8',
}: AnimatedCheckProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.svg
      viewBox="0 0 24 24"
      fill="none"
      className={`shrink-0 rounded-full bg-[var(--badge-success-bg)] text-[var(--badge-success-fg)] ${className}`}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={snappy}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <motion.path
        d="M7 12.5l3.25 3.25L17 9"
        stroke="currentColor"
        strokeWidth={2.25}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={checkDraw}
      />
    </motion.svg>
  )
}
