import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

export type BlobPreviewHandle = {
  url: string
  mimeType: string
  revoke: () => void
}

type BlobOutcome =
  | { key: string; url: string; mimeType: string }
  | { key: string; error: string }

type Props = {
  open: boolean
  title: string
  resourceKey: string | null
  showAuditNotice?: boolean
  onClose: () => void
  fetchBlob: () => Promise<BlobPreviewHandle>
}

export function AuthenticatedBlobSheet({
  open,
  title,
  resourceKey,
  showAuditNotice = false,
  onClose,
  fetchBlob,
}: Props) {
  const { t } = useTranslation()
  const fetchRef = useRef(fetchBlob)
  const [outcome, setOutcome] = useState<BlobOutcome | null>(null)
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    fetchRef.current = fetchBlob
  }, [fetchBlob])

  useEffect(() => {
    if (!open || !resourceKey) return
    let cancelled = false
    let revoke: (() => void) | undefined
    void fetchRef
      .current()
      .then((handle) => {
        if (cancelled) {
          handle.revoke()
          return
        }
        revoke = handle.revoke
        setOutcome({
          key: resourceKey,
          url: handle.url,
          mimeType: handle.mimeType,
        })
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setOutcome({ key: resourceKey, error: getApiErrorMessage(err) })
      })
    return () => {
      cancelled = true
      revoke?.()
    }
  }, [open, resourceKey, reloadTick])

  const matched = outcome?.key === resourceKey ? outcome : null
  const url = matched && 'url' in matched ? matched.url : null
  const mimeType = matched && 'url' in matched ? matched.mimeType : null
  const error = matched && 'error' in matched ? matched.error : null
  const loading = Boolean(open && resourceKey && !matched)
  const isPdf = mimeType === 'application/pdf'

  return (
    <BottomSheet open={open} title={title} onClose={onClose}>
      <div className="flex flex-col gap-3 pb-4">
        {showAuditNotice ? (
          <p className="text-xs text-[var(--text-muted)]">
            {t('vault.auditNotice')}
          </p>
        ) : null}
        {loading ? <SkeletonList count={1} variant="card" /> : null}
        {error ? (
          <InlineAlert
            message={error}
            onRetry={() => setReloadTick((n) => n + 1)}
          />
        ) : null}
        {url && !loading && !error ? (
          isPdf ? (
            <iframe
              title={title}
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
