import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

type Props = {
  open: boolean
  documentId: string | null
  mimeType?: string
  onClose: () => void
}

export function KycDocumentPreviewSheet({
  open,
  documentId,
  mimeType,
  onClose,
}: Props) {
  const { t } = useTranslation()
  const { kyc } = useAppServices()
  const [url, setUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || !documentId) return
    let revoke: (() => void) | undefined
    void kyc
      .fetchDocumentBlob(documentId)
      .then((handle) => {
        revoke = handle.revoke
        setUrl(handle.url)
        setError(null)
      })
      .catch((err: unknown) => {
        setUrl(null)
        setError(getApiErrorMessage(err))
      })
    return () => {
      revoke?.()
      setUrl(null)
      setError(null)
    }
  }, [open, documentId, kyc])

  const loading = Boolean(open && documentId && !url && !error)
  const isPdf = mimeType === 'application/pdf'

  return (
    <BottomSheet open={open} title={t('kyc.previewTitle')} onClose={onClose}>
      <div className="flex flex-col gap-3 pb-4">
        <p className="text-xs text-[var(--text-muted)]">
          {t('kyc.auditNotice')}
        </p>
        {loading ? <SkeletonList count={1} variant="card" /> : null}
        {error ? (
          <InlineAlert
            message={error}
            onRetry={() => {
              if (!documentId) return
              setError(null)
              void kyc.fetchDocumentBlob(documentId).then((h) => setUrl(h.url))
            }}
          />
        ) : null}
        {url && !loading && !error ? (
          isPdf ? (
            <iframe
              title={t('kyc.previewTitle')}
              src={url}
              className="aspect-[3/4] w-full rounded-xl border border-[var(--border-subtle)]"
            />
          ) : (
            <img
              src={url}
              alt=""
              className="aspect-[3/4] w-full rounded-xl border border-[var(--border-subtle)] object-contain"
            />
          )
        ) : null}
      </div>
    </BottomSheet>
  )
}
