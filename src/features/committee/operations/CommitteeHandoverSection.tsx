import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { MeResponse } from '@src/core/api/authSchemas'
import type { GovernanceDocument } from '@src/core/api/handoverSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { CommitteeHandoverDocCard } from '@src/features/committee/operations/CommitteeHandoverDocCard'
import { UploadGovDocSheet } from '@src/features/handover/UploadGovDocSheet'
import { TransferRoleSheet } from '@src/features/handover/TransferRoleSheet'
import { AuthenticatedBlobSheet } from '@src/features/shared/AuthenticatedBlobSheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

export function CommitteeHandoverSection({
  active,
  role,
}: {
  active: boolean
  role: MeResponse['role']
}) {
  const { t } = useTranslation()
  const { handover } = useAppServices()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [rows, setRows] = useState<GovernanceDocument[]>([])
  const [uploadOpen, setUploadOpen] = useState(false)
  const [transferOpen, setTransferOpen] = useState(false)
  const [previewId, setPreviewId] = useState<string | null>(null)
  const [archiveError, setArchiveError] = useState<string | null>(null)
  const preview = rows.find((d) => d.id === previewId) ?? null

  const fetchBlob = useCallback(
    () => handover.fetchDocumentBlob(previewId ?? ''),
    [handover, previewId],
  )
  const resourceKey = useMemo(() => previewId, [previewId])

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      const docs = await handover.listDocuments()
      setRows(docs.filter((d) => !d.isArchived))
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, handover])

  useVisibilityPoll(active, 18_000, refresh)

  const canArchive = role === 'CHAIRMAN' || role === 'SECRETARY'

  return (
    <section className="flex flex-col gap-4">
      <TactileButton variant="primary" onClick={() => setUploadOpen(true)}>
        {t('vault.uploadDoc')}
      </TactileButton>
      {role === 'CHAIRMAN' ? (
        <article className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-4">
          <h3 className="font-semibold">{t('handover.transferSection')}</h3>
          <p className="text-sm text-[var(--text-muted)]">
            {t('handover.transferHint')}
          </p>
          <TactileButton variant="ghost" onClick={() => setTransferOpen(true)}>
            {t('handover.transferCta')}
          </TactileButton>
        </article>
      ) : null}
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
      {archiveError ? <InlineAlert message={archiveError} /> : null}
      {!loading && !error && rows.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">
          {t('vault.docsEmpty')}
        </p>
      ) : null}
      {rows.map((doc) => (
        <CommitteeHandoverDocCard
          key={doc.id}
          doc={doc}
          canArchive={canArchive}
          onView={() => setPreviewId(doc.id)}
          onArchived={() => void refresh()}
          onArchiveError={setArchiveError}
        />
      ))}
      <UploadGovDocSheet
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onSaved={() => void refresh()}
      />
      <TransferRoleSheet
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        onSaved={() => void refresh()}
      />
      <AuthenticatedBlobSheet
        open={Boolean(previewId)}
        title={preview?.title ?? t('vault.viewDoc')}
        resourceKey={resourceKey}
        showAuditNotice={preview?.visibility === 'COMMITTEE_ONLY'}
        onClose={() => setPreviewId(null)}
        fetchBlob={fetchBlob}
      />
    </section>
  )
}
