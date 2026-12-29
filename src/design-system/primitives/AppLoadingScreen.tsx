import { motion, useReducedMotion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Skeleton } from '@src/design-system/primitives/Skeleton'

const pulse = {
  opacity: [0.82, 1, 0.82] as number[],
  scale: [0.96, 1, 0.96] as number[],
}

export function AppLoadingScreen() {
  const { t } = useTranslation()
  const reduceMotion = useReducedMotion()
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[var(--bg-canvas)] px-6">
      <div
        role="status"
        className="flex w-full max-w-[17rem] flex-col items-center gap-5 rounded-3xl bg-[var(--bg-surface)] px-8 py-7 [box-shadow:var(--shadow-card)]"
      >
        <span className="sr-only">{t('app.loading')}</span>
        <motion.div
          className="will-change-[transform,opacity]"
          animate={reduceMotion ? undefined : pulse}
          transition={
            reduceMotion
              ? undefined
              : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          <OpenGateMark />
        </motion.div>
        <motion.div
          aria-hidden
          className="flex w-full flex-col items-center gap-2"
        >
          <Skeleton className="h-2 w-[58%]" />
          <Skeleton className="h-2 w-[38%]" />
        </motion.div>
      </div>
    </main>
  )
}

function OpenGateMark() {
  return (
    <svg
      viewBox="0 0 64 64"
      className="h-14 w-14"
      aria-hidden
      focusable="false"
    >
      <rect
        x="8"
        y="28"
        width="48"
        height="26"
        rx="4"
        fill="var(--art-wall-shade)"
      />
      <path
        d="M22 54V36a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v18"
        fill="var(--canvas-mint)"
      />
      <path d="M22 54l-6 5h32l-6-5" fill="var(--art-wall-shade)" />
      <g
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <path d="M26 38h6v16h-6zM32 38h6v16h-6z" />
        <path d="M26 42v12M32 42v12M38 42v12" strokeWidth="1.5" />
      </g>
      <rect x="6" y="22" width="10" height="32" rx="2" fill="var(--art-wall)" />
      <rect
        x="48"
        y="22"
        width="10"
        height="32"
        rx="2"
        fill="var(--art-wall)"
      />
      <rect x="14" y="18" width="36" height="8" rx="3" fill="var(--art-wall)" />
      <rect x="24" y="20" width="16" height="3" rx="1.5" fill="var(--accent)" />
    </svg>
  )
}
