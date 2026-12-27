import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { MeResponse } from '@src/core/api/authSchemas'
import type { GovernanceDocument } from '@src/core/api/handoverSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { Badge } from '@src/design-system/primitives/Badge'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { UploadGovDocSheet } from '@src/features/handover/UploadGovDocSheet'
import { TransferRoleSheet } from '@src/features/handover/TransferRoleSheet'
import { AuthenticatedBlobSheet } from '@src/features/shared/AuthenticatedBlobSheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { LoadingLine } from '@src/features/shared/LoadingLine'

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
  const [preview, setPreview] = useState<GovernanceDocument | null>(null)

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
        <ChairmanTransferBlock t={t} onOpen={() => setTransferOpen(true)} />
      ) : null}
      {loading ? <LoadingLine /> : null}
      {error ? (
        <InlineAlert
          message={error}
          onRetry={() => {
            setLoading(true)
            void refresh()
          }}
        />
      ) : null}
      {!loading && !error && rows.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">
          {t('vault.docsEmpty')}
        </p>
      ) : null}
      {rows.map((doc) => (
        <DocCard
          key={doc.id}
          doc={doc}
          t={t}
          canArchive={canArchive}
          onView={() => setPreview(doc)}
          onArchive={() => void handover.archive(doc.id).then(() => refresh())}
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
        open={Boolean(preview)}
        title={preview?.title ?? t('vault.viewDoc')}
        mimeType={preview?.mimeType}
        onClose={() => setPreview(null)}
        fetchBlob={() => handover.fetchDocumentBlob(preview?.id ?? '')}
      />
    </section>
  )
}

function ChairmanTransferBlock({
  t,
  onOpen,
}: {
  t: (k: string) => string
  onOpen: () => void
}) {
  return (
    <article className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-4">
      <h3 className="font-semibold">{t('handover.transferSection')}</h3>
      <p className="text-sm text-[var(--text-muted)]">
        {t('handover.transferHint')}
      </p>
      <TactileButton variant="ghost" onClick={onOpen}>
        {t('handover.transferCta')}
      </TactileButton>
    </article>
  )
}

function DocCard({
  doc,
  t,
  canArchive,
  onView,
  onArchive,
}: {
  doc: GovernanceDocument
  t: (k: string) => string
  canArchive: boolean
  onView: () => void
  onArchive: () => void
}) {
  return (
    <article className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-4">
      <DocRowHeader doc={doc} t={t} />
      <div className="flex flex-wrap gap-3">
        <TactileButton variant="ghost" onClick={onView}>
          {t('vault.viewDoc')}
        </TactileButton>
        {canArchive ? (
          <TactileButton variant="ghost" onClick={onArchive}>
            {t('vault.archive')}
          </TactileButton>
        ) : null}
      </div>
    </article>
  )
}

function DocRowHeader({
  doc,
  t,
}: {
  doc: GovernanceDocument
  t: (k: string) => string
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <p className="flex-1 font-medium">{doc.title}</p>
      <Badge tone={doc.visibility === 'PUBLIC' ? 'accent' : 'neutral'}>
        {t(`vault.visibility.${doc.visibility}`)}
      </Badge>
    </div>
  )
}
