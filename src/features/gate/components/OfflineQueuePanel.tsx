import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { QueuedRequest } from '@src/core/interfaces/IOfflineQueueStore'
import { useAppServices } from '@src/app/services/useAppServices'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

export function OfflineQueuePanel() {
  const { t } = useTranslation()
  const { queue, gate } = useAppServices()
  const [items, setItems] = useState<QueuedRequest[]>([])

  useEffect(() => {
    void queue.peek().then(setItems)
    return queue.subscribe(() => {
      void queue.peek().then(setItems)
    })
  }, [queue])

  if (items.length === 0) {
    return (
      <p className="text-sm text-[var(--text-muted)]">{t('gate.queueEmpty')}</p>
    )
  }

  return (
    <div className="flex flex-col gap-3">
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
      <TactileButton onClick={() => void gate.flushOfflineQueue()}>
        {t('gate.flush')}
      </TactileButton>
    </div>
  )
}
