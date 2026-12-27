import { useTranslation } from 'react-i18next'
import type { HelpdeskTicket } from '@src/core/api/helpdeskSchemas'
import { TicketPhotoThumb } from '@src/features/helpdesk/TicketPhotoThumb'

export function TicketPhotoGallery({ ticket }: { ticket: HelpdeskTicket }) {
  const { t } = useTranslation()
  const multi = ticket.hasIssuePhoto && ticket.hasResolutionPhoto
  if (!ticket.hasIssuePhoto && !ticket.hasResolutionPhoto) return null
  return (
    <div className="flex flex-wrap gap-3">
      {ticket.hasIssuePhoto ? (
        <TicketPhotoThumb
          ticketId={ticket.id}
          kind="issue"
          caption={multi ? t('helpdesk.photoIssue') : undefined}
        />
      ) : null}
      {ticket.hasResolutionPhoto ? (
        <TicketPhotoThumb
          ticketId={ticket.id}
          kind="resolution"
          caption={multi ? t('helpdesk.photoProof') : undefined}
        />
      ) : null}
    </div>
  )
}
