import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { snappy } from '@src/design-system/motion'

type TactileButtonProps = {
  loading?: boolean
  children: ReactNode
  variant?: 'primary' | 'ghost'
  disabled?: boolean
  className?: string
  onClick?: () => void
  type?: 'button' | 'submit' | 'reset'
  form?: string
}

export function TactileButton({
  loading = false,
  children,
  variant = 'primary',
  disabled,
  className = '',
  onClick,
  type = 'button',
  form,
}: TactileButtonProps) {
  const base =
    'inline-flex min-h-[var(--touch-target)] min-w-[var(--touch-target)] flex-row items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold disabled:opacity-50'
  const tone =
    variant === 'primary'
      ? 'bg-[var(--accent)] text-[var(--text-on-accent)] [box-shadow:var(--shadow-accent)]'
      : 'bg-[var(--bg-control)] text-[var(--text-primary)] [box-shadow:var(--shadow-control)]'

  return (
    <motion.button
      type={type}
      form={form}
      whileTap={{ scale: disabled || loading ? 1 : 0.97 }}
      transition={snappy}
      className={`${base} ${tone} ${className}`}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading ? (
        <Loader2
          className="size-5 animate-spin motion-reduce:animate-none"
          aria-hidden
        />
      ) : null}
      {children}
    </motion.button>
  )
}
