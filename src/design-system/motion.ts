import type { Transition, Variants } from 'motion/react'

export const snappy: Transition = {
  type: 'spring',
  stiffness: 520,
  damping: 36,
  mass: 0.8,
}

export const sheet: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 42,
  mass: 0.95,
}

export const listStagger: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.02 },
  },
}

export const listStaggerItem: Variants = {
  hidden: { opacity: 0, transform: 'translateY(8px)' },
  show: { opacity: 1, transform: 'translateY(0px)' },
}

/** GPU-friendly motion props — only transform & opacity */
export const gpu = {
  willChange: 'transform, opacity' as const,
  style: { transform: 'translateZ(0)' as const },
}
