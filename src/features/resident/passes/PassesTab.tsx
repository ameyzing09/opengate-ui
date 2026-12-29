import { Plus } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useTranslation } from 'react-i18next'
import type { GuestPass } from '@src/core/api/communitySchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { CreateGuestPassSheet } from '@src/features/resident/passes/CreateGuestPassSheet'
import { GuestPassCard } from '@src/features/resident/passes/GuestPassCard'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

export function PassesTab({ active }: { active: boolean }) {
  const { t } = useTranslation()
  const { passes } = useAppServices()
  const [items, setItems] = useState<GuestPass[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      setItems(await passes.list())
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, passes])

  useVisibilityPoll(active, 5000, refresh)

  return (
    <>
      <PassesBody
        loading={loading}
        error={error}
        items={items}
        onRetry={() => void refresh()}
        onRevoke={async (id) => {
          await passes.revoke(id)
          await refresh()
        }}
      />
      {active ? (
        <button
          type="button"
          className="fixed bottom-[calc(var(--touch-target)+4.5rem)] right-4 z-30 flex min-h-[var(--touch-target)] items-center gap-2 rounded-full bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--bg-canvas)] shadow-lg"
          onClick={() => setSheetOpen(true)}
        >
          <Plus className="size-5" aria-hidden />
          {t('passes.createFab')}
        </button>
      ) : null}
      <CreateGuestPassSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onCreated={() => void refresh()}
      />
    </>
  )
}

function PassesBody({
  loading,
  error,
  items,
  onRetry,
  onRevoke,
}: {
  loading: boolean
  error: string | null
  items: GuestPass[]
  onRetry: () => void
  onRevoke: (id: string) => Promise<void>
}) {
  const { t } = useTranslation()
  if (loading) return <SkeletonList variant="card" />
  if (error) return <InlineAlert message={error} onRetry={onRetry} />
  if (items.length === 0) {
    return (
      <p className="text-sm text-[var(--text-muted)]">{t('passes.empty')}</p>
    )
  }
  return (
    <ul className="flex flex-col gap-4 pb-24">
      {items.map((pass) => (
        <li key={pass.id}>
          <GuestPassCard pass={pass} onRevoke={onRevoke} />
        </li>
      ))}
    </ul>
  )
}
