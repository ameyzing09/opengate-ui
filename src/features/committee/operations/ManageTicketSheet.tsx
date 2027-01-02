import type { HelpdeskTicket } from '@src/core/api/helpdeskSchemas'
import { ManageTicketForm } from '@src/features/committee/operations/ManageTicketForm'

type Props = {
  ticket: HelpdeskTicket | null
  onClose: () => void
  onSaved: () => void
}

export function ManageTicketSheet({ ticket, onClose, onSaved }: Props) {
  if (!ticket) return null
  return (
    <ManageTicketForm
      key={ticket.id}
      ticket={ticket}
      onClose={onClose}
      onSaved={onSaved}
    />
  )
}
