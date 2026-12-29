import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { HelpdeskTicket } from '@src/core/api/helpdeskSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { CommitteeTicketCard } from '@src/features/committee/operations/CommitteeTicketCard'
import {
  HelpdeskFilterPills,
  type HelpdeskFilter,
} from '@src/features/committee/operations/HelpdeskFilterPills'
import { ManageTicketSheet } from '@src/features/committee/operations/ManageTicketSheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

type Props = { active: boolean }

export function CommitteeHelpdeskSection({ active }: Props) {
  const { t } = useTranslation()
  const { helpdesk } = useAppServices()
  const [filter, setFilter] = useState<HelpdeskFilter>('ALL')
  const [items, setItems] = useState<HelpdeskTicket[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [manage, setManage] = useState<HelpdeskTicket | null>(null)

  const load = useCallback(
    async (nextFilter: HelpdeskFilter) => {
      if (!active) return
      setLoading(true)
      try {
        const query =
          nextFilter === 'ALL'
            ? undefined
            : { status: nextFilter as HelpdeskTicket['status'] }
        setItems(await helpdesk.list(query))
        setError(null)
      } catch (err: unknown) {
        setError(getApiErrorMessage(err))
      } finally {
        setLoading(false)
      }
    },
    [active, helpdesk],
  )

  const refresh = useCallback(() => load(filter), [filter, load])

  useVisibilityPoll(active, 8000, refresh)

  const empty = useMemo(
    () => !loading && !error && items.length === 0,
    [error, items.length, loading],
  )

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-base font-semibold">{t('helpdesk.queueTitle')}</h2>
      <HelpdeskFilterPills
        value={filter}
        onPick={(f) => {
          setFilter(f)
          void load(f)
        }}
      />
      {loading ? <SkeletonList variant="card" /> : null}
      {error ? (
        <InlineAlert
          message={error}
          onRetry={() => {
            setLoading(true)
            void refresh()
          }}
        />
      ) : null}
      {empty ? (
        <p className="text-sm text-[var(--text-muted)]">
          {t('helpdesk.empty')}
        </p>
      ) : null}
      {items.map((ticket) => (
        <CommitteeTicketCard
          key={ticket.id}
          ticket={ticket}
          onManage={() => setManage(ticket)}
        />
      ))}
      <ManageTicketSheet
        ticket={manage}
        onClose={() => setManage(null)}
        onSaved={() => void refresh()}
      />
    </section>
  )
}
