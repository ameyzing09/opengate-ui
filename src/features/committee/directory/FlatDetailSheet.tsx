import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { FlatDirectoryDetail } from '@src/core/api/directorySchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

type Props = {
  open: boolean
  flatId: string | null
  label: string
  onClose: () => void
}

export function FlatDetailSheet({ open, flatId, label, onClose }: Props) {
  const { t } = useTranslation()
  const { directory } = useAppServices()
  const [detail, setDetail] = useState<FlatDirectoryDetail | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || !flatId) return
    void directory
      .getFlat(flatId)
      .then((row) => {
        setDetail(row)
        setError(null)
      })
      .catch((err: unknown) => {
        setDetail(null)
        setError(getApiErrorMessage(err))
      })
    return () => {
      setDetail(null)
      setError(null)
    }
  }, [open, flatId, directory])

  const loading = Boolean(open && flatId && !detail && !error)

  return (
    <BottomSheet open={open} title={label} onClose={onClose}>
      <div className="flex flex-col gap-4 pb-4">
        {loading ? <SkeletonList count={2} variant="row" /> : null}
        {error ? <InlineAlert message={error} /> : null}
        {detail && !loading && !error ? (
          <>
            <Section
              title={t('flatKyc.sectionMembers')}
              items={detail.members.map((m) => m.fullName)}
            />
            <Section
              title={t('flatKyc.sectionPets')}
              items={detail.pets.map((p) => p.name)}
            />
            <Section
              title={t('flatKyc.sectionContacts')}
              items={detail.emergencyContacts.map(
                (c) => `${c.contactName} · ${c.phone}`,
              )}
            />
          </>
        ) : null}
      </div>
    </BottomSheet>
  )
}

function Section({ title, items }: { title: string; items: string[] }) {
  const { t } = useTranslation()
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">{t('flatKyc.none')}</p>
      ) : (
        <ul className="flex flex-col gap-2 text-sm">
          {items.map((line) => (
            <li
              key={line}
              className="rounded-lg bg-[var(--bg-elevated)] px-3 py-2"
            >
              {line}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
