import { motion } from 'motion/react'
import { ArrowRight, Loader2 } from 'lucide-react'
import { gpu, snappy } from '@src/design-system/motion'
import { AnimatedCheck } from '@src/design-system/primitives/AnimatedCheck'
import { SlideToSubmitChevronRow } from '@src/design-system/primitives/SlideToSubmitChevronRow'
import { useSlideToSubmitButton } from '@src/design-system/primitives/useSlideToSubmitButton'

type SlideTone = 'accent' | 'danger'

const TONE_CLASS: Record<
  SlideTone,
  { track: string; label: string; puck: string }
> = {
  accent: {
    track: 'bg-[var(--accent)] [box-shadow:var(--shadow-accent)]',
    label: 'text-[var(--text-on-accent)]',
    puck: 'text-[var(--accent-ink)]',
  },
  danger: {
    track:
      'bg-[var(--danger)] [box-shadow:0_0.5rem_1.25rem_-0.5rem_color-mix(in_oklab,var(--danger)_45%,transparent)]',
    label: 'text-[var(--bg-canvas)]',
    puck: 'text-[var(--badge-danger-fg)]',
  },
}

type SlideToSubmitButtonProps = {
  label: string
  loading?: boolean
  disabled?: boolean
  succeeded?: boolean
  resetKey?: number
  requireSlide?: boolean
  tone?: SlideTone
  type?: 'submit' | 'button'
  className?: string
  onTrigger?: () => void
}

export function SlideToSubmitButton({
  label,
  loading = false,
  disabled = false,
  succeeded = false,
  resetKey,
  requireSlide = false,
  tone = 'accent',
  type = 'submit',
  className = '',
  onTrigger,
}: SlideToSubmitButtonProps) {
  const palette = TONE_CLASS[tone]
  const {
    trackRef,
    puckRef,
    submitRef,
    x,
    maxX,
    locked,
    idle,
    dragging,
    labelOpacity,
    chevronFade,
    trailScale,
    nudgeKey,
    insetPx,
    onDragEnd,
    onSubmitClick,
    onSubmitKeyDown,
    onDragStart,
    onDrag,
  } = useSlideToSubmitButton({
    loading,
    disabled,
    resetKey,
    requireSlide,
    onTrigger,
  })

  return (
    <div
      ref={trackRef}
      className={`relative min-h-14 w-full overflow-hidden rounded-full select-none ${palette.track} ${className}`}
    >
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-full origin-left bg-[var(--bg-shimmer)] opacity-40"
        style={{ scaleX: trailScale, ...gpu.style }}
      />
      {idle ? (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-[var(--bg-shimmer)] to-transparent opacity-35 will-change-transform"
          animate={{ x: ['-120%', '120%'] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'linear' }}
        />
      ) : null}
      <motion.span
        aria-hidden
        style={{ opacity: labelOpacity }}
        className={`pointer-events-none absolute inset-0 flex items-center justify-center pl-[calc(var(--touch-target)+2.25rem)] pr-6 text-base font-semibold max-[390px]:pl-16 max-[390px]:pr-5 ${palette.label}`}
      >
        {label}
      </motion.span>
      <SlideToSubmitChevronRow fade={chevronFade} nudgeKey={nudgeKey} />
      <button
        ref={submitRef}
        type={type}
        disabled={locked}
        className={`absolute inset-0 z-10 rounded-full text-base font-semibold opacity-0 ${palette.label}`}
        onClick={onSubmitClick}
        onKeyDown={onSubmitKeyDown}
      >
        {label}
      </button>
      <motion.div
        ref={puckRef}
        drag={locked || maxX <= 0 ? false : 'x'}
        dragConstraints={{ left: 0, right: maxX }}
        dragElastic={0.04}
        dragMomentum={false}
        onDragStart={onDragStart}
        onDrag={onDrag}
        onDragEnd={onDragEnd}
        whileDrag={{ scale: 1.06 }}
        transition={snappy}
        className={`touch-none absolute top-1/2 z-20 flex min-h-[var(--touch-target)] min-w-[var(--touch-target)] -translate-y-1/2 items-center justify-center rounded-full bg-[var(--bg-pill)] [box-shadow:var(--shadow-control)] ${palette.puck}${dragging ? ' brightness-105' : ''}`}
        style={{ x, marginLeft: insetPx, ...gpu.style }}
      >
        {loading ? (
          <Loader2
            className="size-5 animate-spin motion-reduce:animate-none"
            aria-hidden
          />
        ) : succeeded ? (
          <AnimatedCheck className="size-6" />
        ) : (
          <ArrowRight className="size-5" aria-hidden />
        )}
      </motion.div>
    </div>
  )
}
