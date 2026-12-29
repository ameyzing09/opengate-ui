import { motion } from 'motion/react'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { HelpdeskTicket } from '@src/core/api/helpdeskSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { listStagger, listStaggerItem } from '@src/design-system/motion'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { RaiseComplaintSheet } from '@src/features/helpdesk/RaiseComplaintSheet'
import { ResidentTicketCard } from '@src/features/helpdesk/ResidentTicketCard'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

type Props = { active: boolean }

export function HelpdeskResidentView({ active }: Props) {
  const { t } = useTranslation()
  const { helpdesk } = useAppServices()
  const [items, setItems] = useState<HelpdeskTicket[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      setItems(await helpdesk.list())
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, helpdesk])

  useVisibilityPoll(active, 8000, refresh)

  return (
    <section className="flex flex-col gap-3">
      <TactileButton onClick={() => setSheetOpen(true)}>
        {t('helpdesk.raiseCta')}
      </TactileButton>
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
      {!loading && !error && items.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">
          {t('helpdesk.empty')}
        </p>
      ) : null}
      {!loading && !error && items.length > 0 ? (
        <motion.ul
          className="flex flex-col gap-3"
          variants={listStagger}
          initial="hidden"
          animate="show"
        >
          {items.map((ticket) => (
            <motion.li key={ticket.id} variants={listStaggerItem}>
              <ResidentTicketCard
                ticket={ticket}
                onChange={() => void refresh()}
              />
            </motion.li>
          ))}
        </motion.ul>
      ) : null}
      <RaiseComplaintSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onCreated={() => void refresh()}
      />
    </section>
  )
}
