import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { GovernanceDocument } from '@src/core/api/handoverSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { Badge } from '@src/design-system/primitives/Badge'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { AuthenticatedBlobSheet } from '@src/features/shared/AuthenticatedBlobSheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

export function SocietyDocsPanel({ active }: { active: boolean }) {
  const { t } = useTranslation()
  const { handover } = useAppServices()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [rows, setRows] = useState<GovernanceDocument[]>([])
  const [previewId, setPreviewId] = useState<string | null>(null)
  const previewTitle =
    rows.find((d) => d.id === previewId)?.title ?? t('vault.viewDoc')

  const fetchBlob = useCallback(
    () => handover.fetchDocumentBlob(previewId ?? ''),
    [handover, previewId],
  )

  const resourceKey = useMemo(() => previewId, [previewId])

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      setRows(await handover.listDocuments({ visibility: 'PUBLIC' }))
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, handover])

  useVisibilityPoll(active, 20_000, refresh)

  if (loading) return <SkeletonList variant="row" />
  if (error) {
    return (
      <InlineAlert
        message={error}
        onRetry={() => {
          setLoading(true)
          void refresh()
        }}
      />
    )
  }

  return (
    <section className="flex flex-col gap-3">
      {rows.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">
          {t('vault.docsEmpty')}
        </p>
      ) : (
        rows.map((doc) => (
          <article
            key={doc.id}
            className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-4"
          >
            <div className="flex flex-wrap items-center gap-2">
              <p className="flex-1 font-medium">{doc.title}</p>
              <Badge tone="neutral">
                {t(`vault.docCategory.${doc.category}`)}
              </Badge>
            </div>
            <TactileButton variant="ghost" onClick={() => setPreviewId(doc.id)}>
              {t('vault.viewDoc')}
            </TactileButton>
          </article>
        ))
      )}
      <AuthenticatedBlobSheet
        open={Boolean(previewId)}
        title={previewTitle}
        resourceKey={resourceKey}
        onClose={() => setPreviewId(null)}
        fetchBlob={fetchBlob}
      />
    </section>
  )
}
