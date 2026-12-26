import { useTranslation } from 'react-i18next'
import type { HelpdeskTicket } from '@src/core/api/helpdeskSchemas'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { HelpdeskStatusBadge } from '@src/features/helpdesk/HelpdeskStatusBadge'
import { TicketPhotoThumb } from '@src/features/helpdesk/TicketPhotoThumb'

export function CommitteeTicketCard({
  ticket,
  onManage,
}: {
  ticket: HelpdeskTicket
  onManage: () => void
}) {
  const { t } = useTranslation()
  return (
    <article className="flex flex-col gap-2 rounded-2xl bg-[var(--bg-surface)] p-4">
      <header className="flex flex-wrap items-center gap-2">
        <span className="font-semibold">
          {ticket.wing}-{ticket.flatNumber}
        </span>
        <span className="text-xs text-[var(--text-muted)]">
          {ticket.ticketNumber}
        </span>
        <HelpdeskStatusBadge status={ticket.status} />
      </header>
      <p className="text-sm">{t(`helpdesk.category.${ticket.category}`)}</p>
      <p className="font-medium">{ticket.title}</p>
      {ticket.hasIssuePhoto ? (
        <TicketPhotoThumb ticketId={ticket.id} kind="issue" />
      ) : null}
      <TactileButton onClick={onManage}>
        {t('helpdesk.manageCta')}
      </TactileButton>
    </article>
  )
}
