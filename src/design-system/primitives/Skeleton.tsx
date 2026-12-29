import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

type SkeletonProps = {
  className?: string
}

type SkeletonGroupProps = SkeletonProps & {
  /** Localized loading announcement; defaults to the shared app copy. */
  label?: string
}

const SURFACE =
  'rounded-[var(--radius-card)] bg-[var(--bg-surface)] [box-shadow:var(--shadow-card)]'

/** Decorative shimmer block; wrap groups in SkeletonCard or SkeletonRow. */
export function Skeleton({ className = 'h-4 w-full' }: SkeletonProps) {
  return (
    <span
      aria-hidden
      className={`skeleton-shimmer block rounded-full ${className}`}
    />
  )
}

function LoadingGroup({
  label,
  className,
  children,
}: SkeletonGroupProps & { children: ReactNode }) {
  const { t } = useTranslation()
  return (
    <div role="status" className={`${SURFACE} ${className}`}>
      <span className="sr-only">{label ?? t('app.loading')}</span>
      {children}
    </div>
  )
}

export function SkeletonCard({ label, className = '' }: SkeletonGroupProps) {
  return (
    <LoadingGroup
      label={label}
      className={`flex flex-col gap-3 p-4 ${className}`}
    >
      <Skeleton className="h-5 w-2/5" />
      <Skeleton className="h-3.5 w-full" />
      <Skeleton className="h-3.5 w-3/4" />
    </LoadingGroup>
  )
}

export function SkeletonRow({ label, className = '' }: SkeletonGroupProps) {
  return (
    <LoadingGroup
      label={label}
      className={`flex items-center gap-3 p-3 ${className}`}
    >
      <Skeleton className="size-10 shrink-0" />
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        <Skeleton className="h-3.5 w-1/2" />
        <Skeleton className="h-3 w-1/3" />
      </span>
    </LoadingGroup>
  )
}
