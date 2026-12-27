import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { LoadingLine } from '@src/features/shared/LoadingLine'

type Props = {
  open: boolean
  title: string
  mimeType?: string
  onClose: () => void
  fetchBlob: () => Promise<{ url: string; revoke: () => void }>
}

export function AuthenticatedBlobSheet({
  open,
  title,
  mimeType,
  onClose,
  fetchBlob,
}: Props) {
  const { t } = useTranslation()
  const [url, setUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    let revoke: (() => void) | undefined
    void fetchBlob()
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
  }, [open, fetchBlob])

  const loading = Boolean(open && !url && !error)
  const isPdf = mimeType === 'application/pdf'

  return (
    <BottomSheet open={open} title={title} onClose={onClose}>
      <div className="flex flex-col gap-3 pb-4">
        <p className="text-xs text-[var(--text-muted)]">
          {t('vault.auditNotice')}
        </p>
        {loading ? <LoadingLine /> : null}
        {error ? (
          <InlineAlert
            message={error}
            onRetry={() => {
              setError(null)
              void fetchBlob().then((h) => setUrl(h.url))
            }}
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
