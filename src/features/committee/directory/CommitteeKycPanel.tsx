import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type {
  KycDocument,
  LeaseAlert,
  TenantLease,
} from '@src/core/api/kycSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useAppServices } from '@src/app/services/useAppServices'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { KycReviewSheet } from '@src/features/committee/directory/KycReviewSheet'
import { LeaseAlertBadge } from '@src/features/kyc/LeaseAlertBadge'
import { KycDocumentPreviewSheet } from '@src/features/kyc/KycDocumentPreviewSheet'
import { KycVerificationBadge } from '@src/features/kyc/KycVerificationBadge'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

type Props = { active: boolean }
type ReviewTarget = Parameters<typeof KycReviewSheet>[0]['target']

export function CommitteeKycPanel({ active }: Props) {
  const { t } = useTranslation()
  const { kyc } = useAppServices()
  const [alerts, setAlerts] = useState<LeaseAlert[]>([])
  const [leases, setLeases] = useState<TenantLease[]>([])
  const [docs, setDocs] = useState<KycDocument[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [previewId, setPreviewId] = useState<string | null>(null)
  const [previewMime, setPreviewMime] = useState<string>()
  const [review, setReview] = useState<ReviewTarget>(null)

  const refresh = useCallback(async () => {
    if (!active) return
    try {
      const [alertRows, leaseRows, docRows] = await Promise.all([
        kyc.listExpiring(),
        kyc.listLeases({ status: 'PENDING' }),
        kyc.listDocuments({ status: 'PENDING' }),
      ])
      setAlerts(alertRows)
      setLeases(leaseRows)
      setDocs(docRows)
      setError(null)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [active, kyc])

  useVisibilityPoll(active, 15_000, refresh)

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
      <section className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-4">
        <h3 className="text-sm font-semibold">{t('kyc.alertsTitle')}</h3>
        {alerts.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            {t('kyc.alertsEmpty')}
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {alerts.map((a) => (
              <li key={a.id} className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium">
                    {a.wing}-{a.flatNumber} · {a.tenantFullName}
                  </span>
                  <LeaseAlertBadge
                    severity={a.alertSeverity}
                    daysRemaining={a.daysRemaining}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <QueueSection
        title={t('kyc.queueLeases')}
        empty={t('kyc.queueLeasesEmpty')}
        items={leases.map((l) => ({
          id: l.id,
          label: `${l.wing}-${l.flatNumber} · ${l.tenantFullName}`,
          status: l.verificationStatus,
          onView: undefined,
          onReview: () =>
            setReview({
              kind: 'lease',
              id: l.id,
              title: l.tenantFullName,
            }),
        }))}
        viewLabel={t('kyc.view')}
        reviewLabel={t('kyc.review')}
      />
      <QueueSection
        title={t('kyc.queueDocs')}
        empty={t('kyc.queueDocsEmpty')}
        items={docs.map((d) => ({
          id: d.id,
          label: t(`kyc.docType.${d.docType}`),
          status: d.verificationStatus,
          onView: () => {
            setPreviewId(d.id)
            setPreviewMime(d.mimeType)
          },
          onReview: () =>
            setReview({
              kind: 'document',
              id: d.id,
              title: t(`kyc.docType.${d.docType}`),
            }),
        }))}
        viewLabel={t('kyc.view')}
        reviewLabel={t('kyc.review')}
      />
      <KycDocumentPreviewSheet
        open={Boolean(previewId)}
        documentId={previewId}
        mimeType={previewMime}
        onClose={() => setPreviewId(null)}
      />
      <KycReviewSheet
        open={Boolean(review)}
        target={review}
        onClose={() => setReview(null)}
        onDone={() => void refresh()}
      />
    </div>
  )
}

function QueueSection({
  title,
  empty,
  items,
  viewLabel,
  reviewLabel,
}: {
  title: string
  empty: string
  items: {
    id: string
    label: string
    status: KycDocument['verificationStatus']
    onView?: () => void
    onReview: () => void
  }[]
  viewLabel: string
  reviewLabel: string
}) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">{empty}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-2 rounded-xl bg-[var(--bg-elevated)] p-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium">{item.label}</span>
                <KycVerificationBadge status={item.status} />
              </div>
              <div className="flex gap-2">
                {item.onView ? (
                  <TactileButton variant="ghost" onClick={item.onView}>
                    {viewLabel}
                  </TactileButton>
                ) : null}
                <TactileButton variant="ghost" onClick={item.onReview}>
                  {reviewLabel}
                </TactileButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
