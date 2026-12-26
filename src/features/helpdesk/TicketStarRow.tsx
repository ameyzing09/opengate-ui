import { Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function TicketStarRow({
  value,
  onPick,
}: {
  value: number
  onPick: (n: number) => void
}) {
  const { t } = useTranslation()
  return (
    <div className="flex gap-2">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className="flex min-h-[var(--touch-target)] min-w-[var(--touch-target)] items-center justify-center rounded-xl bg-[var(--bg-elevated)]"
          aria-label={t('helpdesk.starLabel', { count: n })}
          onClick={() => onPick(n)}
        >
          <Star
            className="size-6"
            fill={n <= value ? 'var(--accent)' : 'transparent'}
            stroke="var(--accent)"
          />
        </button>
      ))}
    </div>
  )
}
