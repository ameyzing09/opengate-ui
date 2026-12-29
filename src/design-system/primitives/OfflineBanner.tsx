import { CloudOff, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'

type OfflineBannerProps = {
  offline?: boolean
  aiFallback?: boolean
}

export function OfflineBanner({
  offline = false,
  aiFallback = false,
}: OfflineBannerProps) {
  const { t } = useTranslation()
  if (!offline && !aiFallback) return null

  const label = offline ? t('status.offline') : t('status.aiFallback')

  return <StatusPill icon={offline ? CloudOff : Sparkles} label={label} />
}

function StatusPill({
  icon: Icon,
  label,
}: {
  icon: typeof CloudOff
  label: string
}) {
  return (
    <div
      role="status"
      className="flex items-center justify-center px-4 pb-2 pt-3"
    >
      <span className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-control)] px-3 py-1.5 text-xs font-medium [box-shadow:var(--shadow-control)] text-[var(--text-muted)]">
        <Icon className="size-3.5 shrink-0" aria-hidden />
        {label}
      </span>
    </div>
  )
}
