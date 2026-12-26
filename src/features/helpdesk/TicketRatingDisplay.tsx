import { useTranslation } from 'react-i18next'

export function TicketRatingDisplay({ rating }: { rating: number }) {
  const { t } = useTranslation()
  const filled = '★'.repeat(rating)
  const empty = '☆'.repeat(5 - rating)
  return (
    <p className="text-sm text-[var(--text-muted)]">
      <span className="text-[var(--warning)]" aria-hidden>
        {filled}
        {empty}
      </span>{' '}
      <span>{t('helpdesk.ratingScore', { value: rating })}</span>
    </p>
  )
}
