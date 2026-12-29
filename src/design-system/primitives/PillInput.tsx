import type { LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'

type PillInputProps = ComponentProps<'input'> & {
  /** Optional decorative leading icon. */
  icon?: LucideIcon
}

export function PillInput({
  icon: Icon,
  className = '',
  ...props
}: PillInputProps) {
  if (!Icon) return <input {...props} className={`og-input ${className}`} />

  return (
    <span className="relative flex w-full min-w-0 items-center">
      <Icon
        className="pointer-events-none absolute left-4 size-4.5 text-[var(--text-muted)]"
        aria-hidden
      />
      <input {...props} className={`og-input w-full pl-11 ${className}`} />
    </span>
  )
}
