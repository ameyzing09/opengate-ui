import type { Transition, Variants } from 'motion/react'

/* Springs are tuned near critical damping: quick settle, no visible bounce. */
export const snappy: Transition = {
  type: 'spring',
  stiffness: 600,
  damping: 40,
  mass: 0.8,
}

export const sheet: Transition = {
  type: 'spring',
  stiffness: 440,
  damping: 40,
  mass: 0.9,
}

export const reveal: Transition = {
  duration: 0.5,
  ease: [0.22, 1, 0.36, 1],
}

export const checkDraw: Transition = {
  type: 'spring',
  stiffness: 260,
  damping: 30,
  mass: 0.8,
}

export const listStagger: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { ...snappy, staggerChildren: 0.04, delayChildren: 0.01 },
  },
}

export const listStaggerItem: Variants = {
  hidden: { opacity: 0, transform: 'translateY(6px)' },
  show: { opacity: 1, transform: 'translateY(0px)', transition: snappy },
}

/** GPU-friendly motion props — only transform & opacity */
export const gpu = {
  willChange: 'transform, opacity' as const,
  style: { transform: 'translateZ(0)' as const },
}
