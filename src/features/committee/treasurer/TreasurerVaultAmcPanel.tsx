import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { AmcAlert } from '@src/core/api/vendorSchemas'
import type {
  GovernanceDocCategory,
  GovernanceDocument,
} from '@src/core/api/handoverSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { Badge } from '@src/design-system/primitives/Badge'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { UploadGovDocSheet } from '@src/features/handover/UploadGovDocSheet'
import { AmcAlertsCard } from '@src/features/vendors/AmcAlertsCard'
import { AuthenticatedBlobSheet } from '@src/features/shared/AuthenticatedBlobSheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

const treasurerCategories: GovernanceDocCategory[] = ['BANK_STATEMENT', 'OTHER']

export function TreasurerVaultAmcPanel({ active }: { active: boolean }) {
  const { t } = useTranslation()
  const { handover, vendors } = useAppServices()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [alerts, setAlerts] = useState<AmcAlert[]>([])
  const [docs, setDocs] = useState<GovernanceDocument[]>([])
  const [uploadOpen, setUploadOpen] = useState(false)
  const [previewId, setPreviewId] = useState<string | null>(null)
  const preview = docs.find((d) => d.id === previewId) ?? null

  const fetchBlob = useCallback(
    () => handover.fetchDocumentBlob(previewId ?? ''),
    [handover, previewId],
  )
  const resourceKey = useMemo(() => previewId, [previewId])

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      const [amc, governance] = await Promise.all([
        vendors.listExpiringAmc(45),
        handover.listDocuments(),
      ])
      setAlerts(amc)
      setDocs(governance.filter((d) => !d.isArchived))
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, handover, vendors])

  useVisibilityPoll(active, 20_000, refresh)

  if (loading) return <SkeletonList variant="card" />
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
    <section className="flex flex-col gap-4">
      <TactileButton variant="primary" onClick={() => setUploadOpen(true)}>
        {t('vault.uploadDoc')}
      </TactileButton>
      <AmcAlertsCard alerts={alerts} />
      <VaultDocsList docs={docs} t={t} onPreview={setPreviewId} />
      <UploadGovDocSheet
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onSaved={() => void refresh()}
        allowedCategories={treasurerCategories}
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

function VaultDocsList({
  docs,
  t,
  onPreview,
}: {
  docs: GovernanceDocument[]
  t: (k: string) => string
  onPreview: (id: string) => void
}) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-base font-semibold">{t('vault.committeeDocs')}</h3>
      {docs.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">
          {t('vault.docsEmpty')}
        </p>
      ) : (
        docs.map((doc) => (
          <article
            key={doc.id}
            className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-4"
          >
            <VaultDocRow doc={doc} t={t} />
            <TactileButton variant="ghost" onClick={() => onPreview(doc.id)}>
              {t('vault.viewDoc')}
            </TactileButton>
          </article>
        ))
      )}
    </div>
  )
}

function VaultDocRow({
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
