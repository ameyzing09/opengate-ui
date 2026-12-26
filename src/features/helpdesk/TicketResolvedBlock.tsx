import { useTranslation } from 'react-i18next'
import type { HelpdeskTicket } from '@src/core/api/helpdeskSchemas'
import { TicketPhotoGallery } from '@src/features/helpdesk/TicketPhotoGallery'
import { TicketRatingDisplay } from '@src/features/helpdesk/TicketRatingDisplay'

export function TicketResolvedBlock({ ticket }: { ticket: HelpdeskTicket }) {
  const { t } = useTranslation()
  if (ticket.status !== 'RESOLVED' && ticket.status !== 'CLOSED') return null
  return (
    <div className="flex flex-col gap-3 border-t border-[var(--border-subtle)] pt-3">
      {ticket.resolutionNote ? (
        <p className="text-sm text-[var(--text-muted)]">
          <span className="font-medium text-[var(--text-primary)]">
            {t('helpdesk.resolutionNote')}:
          </span>{' '}
          {ticket.resolutionNote}
        </p>
      ) : null}
      {ticket.rating !== null ? (
        <TicketRatingDisplay rating={ticket.rating} />
      ) : null}
      <TicketPhotoGallery ticket={ticket} />
    </div>
  )
}
