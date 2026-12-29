import { motion, useReducedMotion, type MotionValue } from 'motion/react'
import { ChevronRight } from 'lucide-react'

type SlideToSubmitChevronRowProps = {
  fade: MotionValue<number>
  nudgeKey?: number
}

export function SlideToSubmitChevronRow({
  fade,
  nudgeKey = 0,
}: SlideToSubmitChevronRowProps) {
  const reduceMotion = useReducedMotion()
  const wave = reduceMotion ? { opacity: 0.55 } : { opacity: [0.2, 0.95, 0.2] }
  const waveT = { duration: 1.35, repeat: Infinity, ease: 'easeInOut' as const }
  return (
    <motion.span
      aria-hidden
      style={{ opacity: fade }}
      className="pointer-events-none absolute top-1/2 left-[calc(var(--touch-target)+0.2rem)] flex -translate-y-1/2 gap-px max-[390px]:gap-0 text-[var(--text-on-accent)]"
    >
      {[0, 0.18, 0.36].map((delay) => (
        <motion.span
          key={`${nudgeKey}-${delay}`}
          animate={wave}
          transition={{ ...waveT, delay }}
        >
          <ChevronRight className="size-4" strokeWidth={2.5} />
        </motion.span>
      ))}
    </motion.span>
  )
}
