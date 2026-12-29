import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { KycDocument, TenantLease } from '@src/core/api/kycSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { AddTenantKycSheet } from '@src/features/kyc/AddTenantKycSheet'
import { KycDocumentPreviewSheet } from '@src/features/kyc/KycDocumentPreviewSheet'
import { KycVerificationBadge } from '@src/features/kyc/KycVerificationBadge'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

type Props = { active: boolean }

export function TenantKycPanel({ active }: Props) {
  const { t } = useTranslation()
  const { kyc, directory } = useAppServices()
  const [leases, setLeases] = useState<TenantLease[]>([])
  const [docs, setDocs] = useState<KycDocument[]>([])
  const [flatId, setFlatId] = useState<string | undefined>()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [previewId, setPreviewId] = useState<string | null>(null)
  const [previewMime, setPreviewMime] = useState<string | undefined>()

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      const flat = await directory.myFlat()
      setFlatId(flat.id)
      const [leaseRows, docRows] = await Promise.all([
        kyc.listLeases({ flatId: flat.id }),
        kyc.listDocuments({ flatId: flat.id }),
      ])
      setLeases(leaseRows)
      setDocs(docRows)
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, directory, kyc])

  useVisibilityPoll(active, 12_000, refresh)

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
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold">{t('kyc.leasesTitle')}</h3>
        {leases.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            {t('kyc.emptyLeases')}
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {leases.map((lease) => (
              <li
                key={lease.id}
                className="flex flex-col gap-2 rounded-xl bg-[var(--bg-elevated)] p-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium">
                    {lease.tenantFullName}
                  </span>
                  <KycVerificationBadge status={lease.verificationStatus} />
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  {t('kyc.leaseDates', {
                    start: lease.leaseStartDate,
                    end: lease.leaseEndDate,
                  })}
                </p>
                {lease.rejectionReason ? (
                  <p className="text-xs text-[var(--danger)]" role="alert">
                    {lease.rejectionReason}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold">{t('kyc.documentsTitle')}</h3>
        {docs.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            {t('kyc.emptyDocs')}
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {docs.map((doc) => (
              <li
                key={doc.id}
                className="flex flex-col gap-2 rounded-xl bg-[var(--bg-elevated)] p-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium">
                    {t(`kyc.docType.${doc.docType}`)}
                  </span>
                  <KycVerificationBadge status={doc.verificationStatus} />
                </div>
                <TactileButton
                  variant="ghost"
                  onClick={() => {
                    setPreviewId(doc.id)
                    setPreviewMime(doc.mimeType)
                  }}
                >
                  {t('kyc.view')}
                </TactileButton>
                {doc.reviewNote ? (
                  <p className="text-xs text-[var(--text-muted)]">
                    {doc.reviewNote}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
      <TactileButton onClick={() => setSheetOpen(true)}>
        {t('kyc.addCta')}
      </TactileButton>
      <AddTenantKycSheet
        open={sheetOpen}
        flatId={flatId}
        onClose={() => setSheetOpen(false)}
        onSaved={() => void refresh()}
      />
      <KycDocumentPreviewSheet
        open={Boolean(previewId)}
        documentId={previewId}
        mimeType={previewMime}
        onClose={() => setPreviewId(null)}
      />
    </div>
  )
}
