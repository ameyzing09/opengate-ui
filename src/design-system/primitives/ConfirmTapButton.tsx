import { motion } from 'motion/react'
import { Loader2 } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { snappy } from '@src/design-system/motion'

const ARM_MS = 3500

type ConfirmTapButtonProps = {
  label: string
  confirmLabel: string
  disabled?: boolean
  loading?: boolean
  className?: string
  onConfirm: () => void
}

export function ConfirmTapButton({
  label,
  confirmLabel,
  disabled = false,
  loading = false,
  className = '',
  onConfirm,
}: ConfirmTapButtonProps) {
  const [armedRaw, setArmedRaw] = useState(false)
  const armed = armedRaw && !disabled && !loading
  const liveId = useId()
  const rootRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!armedRaw) return
    const timer = window.setTimeout(() => setArmedRaw(false), ARM_MS)
    return () => window.clearTimeout(timer)
  }, [armedRaw])

  const tone = armed
    ? 'border border-[var(--danger)] bg-[var(--bg-surface)] text-[var(--danger)] [box-shadow:var(--shadow-control)]'
    : 'bg-[var(--bg-control)] text-[var(--text-primary)] [box-shadow:var(--shadow-control)]'

  const handleClick = () => {
    if (disabled || loading) return
    if (!armedRaw) {
      setArmedRaw(true)
      return
    }
    setArmedRaw(false)
    onConfirm()
  }

  return (
    <motion.button
      ref={rootRef}
      type="button"
      whileTap={{ scale: disabled || loading ? 1 : 0.97 }}
      transition={snappy}
      disabled={disabled || loading}
      className={`inline-flex min-h-[var(--touch-target)] min-w-[var(--touch-target)] flex-1 flex-row items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold disabled:opacity-50 ${tone} ${className}`}
      onClick={handleClick}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null)) {
          setArmedRaw(false)
        }
      }}
    >
      {loading ? (
        <Loader2
          className="size-5 shrink-0 animate-spin motion-reduce:animate-none"
          aria-hidden
        />
      ) : null}
      <span id={liveId} aria-live="polite">
        {armed ? confirmLabel : label}
      </span>
    </motion.button>
  )
}
