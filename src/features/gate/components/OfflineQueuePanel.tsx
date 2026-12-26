import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { QueuedRequest } from '@src/core/interfaces/IOfflineQueueStore'
import type { OfflineQueueStatus } from '@src/core/interfaces/IOfflineQueueStore'
import { useAppServices } from '@src/app/services/useAppServices'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type OfflineQueuePanelProps = {
  onSynced?: () => void
}

export function OfflineQueuePanel({ onSynced }: OfflineQueuePanelProps) {
  const { t } = useTranslation()
  const { queue, gate } = useAppServices()
  const [items, setItems] = useState<QueuedRequest[]>([])
  const [status, setStatus] = useState<OfflineQueueStatus>('idle')
  const [syncError, setSyncError] = useState<string | null>(null)
  const [syncing, setSyncing] = useState(false)

  useEffect(() => {
    void queue.peek().then(setItems)
    return queue.subscribe((snap) => {
      setStatus(snap.status)
      void queue.peek().then(setItems)
    })
  }, [queue])

  const flush = async () => {
    setSyncing(true)
    setSyncError(null)
    const result = await gate.flushOfflineQueue()
    setSyncing(false)
    if (!result.ok) setSyncError(result.message)
    else onSynced?.()
  }

  if (items.length === 0) {
    return (
      <p className="text-sm text-[var(--text-muted)]">{t('gate.queueEmpty')}</p>
    )
  }

  return (
    <QueueBody
      items={items}
      status={status}
      syncError={syncError}
      syncing={syncing}
      onFlush={() => void flush()}
      t={t}
    />
  )
}

function QueueBody({
  items,
  status,
  syncError,
  syncing,
  onFlush,
  t,
}: {
  items: QueuedRequest[]
  status: OfflineQueueStatus
  syncError: string | null
  syncing: boolean
  onFlush: () => void
  t: (key: string) => string
}) {
  const showError =
    syncError ?? (status === 'error' ? t('gate.syncFailed') : null)
  return (
    <div className="flex flex-col gap-3">
      {showError ? <InlineAlert message={showError} onRetry={onFlush} /> : null}
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li
            key={item.idempotencyKey}
            className="rounded-xl bg-[var(--bg-surface)] p-3 text-sm"
          >
            <p className="font-semibold">{t('gate.queueItem')}</p>
            <p className="text-[var(--text-muted)]">{item.method}</p>
          </li>
        ))}
      </ul>
      <TactileButton loading={syncing} onClick={onFlush}>
        {t('gate.flush')}
      </TactileButton>
    </div>
  )
}
