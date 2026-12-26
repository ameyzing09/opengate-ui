import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { HelpdeskTicket } from '@src/core/api/helpdeskSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { HelpdeskPriorityBadge } from '@src/features/helpdesk/HelpdeskPriorityBadge'
import { HelpdeskStatusBadge } from '@src/features/helpdesk/HelpdeskStatusBadge'
import { TicketPhotoThumb } from '@src/features/helpdesk/TicketPhotoThumb'
import { TicketRatingPanel } from '@src/features/helpdesk/TicketRatingPanel'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type Props = { ticket: HelpdeskTicket; onChange: () => void }

export function ResidentTicketCard({ ticket, onChange }: Props) {
  const { t } = useTranslation()
  const { helpdesk } = useAppServices()
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const cancel = async () => {
    setBusy(true)
    setError(null)
    try {
      await helpdesk.cancel(ticket.id)
      onChange()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setBusy(false)
      setConfirmCancel(false)
    }
  }

  return (
    <article className="flex flex-col gap-2 rounded-2xl bg-[var(--bg-surface)] p-4">
      <header className="flex flex-wrap items-center gap-2">
        <span className="font-semibold">{ticket.ticketNumber}</span>
        <span className="rounded-full bg-[var(--bg-elevated)] px-2 py-0.5 text-xs">
          {t(`helpdesk.category.${ticket.category}`)}
        </span>
        <HelpdeskPriorityBadge priority={ticket.priority} />
        <HelpdeskStatusBadge status={ticket.status} />
      </header>
      <p className="font-medium">{ticket.title}</p>
      <p className="text-sm text-[var(--text-muted)]">{ticket.description}</p>
      {ticket.assignedToName ? (
        <p className="text-sm">
          {t('helpdesk.assignee', { name: ticket.assignedToName })}
        </p>
      ) : null}
      {ticket.hasIssuePhoto ? (
        <TicketPhotoThumb ticketId={ticket.id} kind="issue" />
      ) : null}
      {error ? (
        <InlineAlert message={error} onRetry={() => void cancel()} />
      ) : null}
      {ticket.status === 'OPEN' ? (
        <CancelRow
          confirm={confirmCancel}
          busy={busy}
          onAsk={() => setConfirmCancel(true)}
          onCancel={() => void cancel()}
          onDismiss={() => setConfirmCancel(false)}
        />
      ) : null}
      {ticket.status === 'RESOLVED' && ticket.rating === null ? (
        <TicketRatingPanel ticket={ticket} onRated={onChange} />
      ) : null}
    </article>
  )
}

function CancelRow({
  confirm,
  busy,
  onAsk,
  onCancel,
  onDismiss,
}: {
  confirm: boolean
  busy: boolean
  onAsk: () => void
  onCancel: () => void
  onDismiss: () => void
}) {
  const { t } = useTranslation()
  if (!confirm) {
    return (
      <TactileButton variant="ghost" onClick={onAsk}>
        {t('helpdesk.cancelTicket')}
      </TactileButton>
    )
  }
  return (
    <div className="flex gap-2">
      <TactileButton variant="ghost" onClick={onDismiss}>
        {t('directory.cancelLink')}
      </TactileButton>
      <TactileButton loading={busy} onClick={onCancel}>
        {t('helpdesk.confirmCancel')}
      </TactileButton>
    </div>
  )
}
