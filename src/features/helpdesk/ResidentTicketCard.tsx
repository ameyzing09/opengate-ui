import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { HelpdeskTicket } from '@src/core/api/helpdeskSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { HelpdeskCategoryBadge } from '@src/features/helpdesk/HelpdeskCategoryBadge'
import { HelpdeskPriorityBadge } from '@src/features/helpdesk/HelpdeskPriorityBadge'
import { HelpdeskStatusBadge } from '@src/features/helpdesk/HelpdeskStatusBadge'
import { TicketPhotoGallery } from '@src/features/helpdesk/TicketPhotoGallery'
import { TicketRatingPanel } from '@src/features/helpdesk/TicketRatingPanel'
import { TicketResolvedBlock } from '@src/features/helpdesk/TicketResolvedBlock'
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
    <article className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-4">
      <header className="flex flex-wrap items-center gap-2">
        <span className="font-semibold">{ticket.ticketNumber}</span>
        <HelpdeskCategoryBadge category={ticket.category} />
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
      {ticket.status !== 'RESOLVED' && ticket.status !== 'CLOSED' ? (
        <TicketPhotoGallery ticket={ticket} />
      ) : null}
      <TicketResolvedBlock ticket={ticket} />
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
    <div className="flex gap-3">
      <TactileButton variant="ghost" onClick={onDismiss}>
        {t('directory.cancelLink')}
      </TactileButton>
      <TactileButton loading={busy} onClick={onCancel}>
        {t('helpdesk.confirmCancel')}
      </TactileButton>
    </div>
  )
}
