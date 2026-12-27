import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { AmcAlert } from '@src/core/api/vendorSchemas'
import type { GovernanceDocument } from '@src/core/api/handoverSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { Badge } from '@src/design-system/primitives/Badge'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { AmcAlertsCard } from '@src/features/vendors/AmcAlertsCard'
import { AuthenticatedBlobSheet } from '@src/features/shared/AuthenticatedBlobSheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { LoadingLine } from '@src/features/shared/LoadingLine'

export function TreasurerVaultAmcPanel({ active }: { active: boolean }) {
  const { t } = useTranslation()
  const { handover, vendors } = useAppServices()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [alerts, setAlerts] = useState<AmcAlert[]>([])
  const [docs, setDocs] = useState<GovernanceDocument[]>([])
  const [preview, setPreview] = useState<GovernanceDocument | null>(null)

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

  if (loading) return <LoadingLine />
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
      <AmcAlertsCard alerts={alerts} />
      <VaultDocsList docs={docs} t={t} onPreview={setPreview} />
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

function VaultDocsList({
  docs,
  t,
  onPreview,
}: {
  docs: GovernanceDocument[]
  t: (k: string) => string
  onPreview: (d: GovernanceDocument) => void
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
            <TactileButton variant="ghost" onClick={() => onPreview(doc)}>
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
