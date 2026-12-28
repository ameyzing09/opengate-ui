import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { GovernanceDocument } from '@src/core/api/handoverSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { Badge } from '@src/design-system/primitives/Badge'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

export function CommitteeHandoverDocCard({
  doc,
  canArchive,
  onView,
  onArchived,
  onArchiveError,
}: {
  doc: GovernanceDocument
  canArchive: boolean
  onView: () => void
  onArchived: () => void
  onArchiveError: (msg: string | null) => void
}) {
  const { t } = useTranslation()
  const { handover } = useAppServices()
  const [confirming, setConfirming] = useState(false)
  const [archiving, setArchiving] = useState(false)

  const archive = async () => {
    if (!confirming) {
      setConfirming(true)
      onArchiveError(null)
      return
    }
    setArchiving(true)
    onArchiveError(null)
    try {
      await handover.archive(doc.id)
      setConfirming(false)
      onArchived()
    } catch (err: unknown) {
      onArchiveError(getApiErrorMessage(err))
      setConfirming(false)
    } finally {
      setArchiving(false)
    }
  }

  return (
    <article className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-4">
      <div className="flex flex-wrap items-center gap-2">
        <p className="flex-1 font-medium">{doc.title}</p>
        <Badge tone={doc.visibility === 'PUBLIC' ? 'accent' : 'neutral'}>
          {t(`vault.visibility.${doc.visibility}`)}
        </Badge>
      </div>
      <div className="flex flex-wrap gap-3">
        <TactileButton variant="ghost" onClick={onView}>
          {t('vault.viewDoc')}
        </TactileButton>
        {canArchive ? (
          <TactileButton
            variant="ghost"
            disabled={archiving}
            onClick={() => void archive()}
          >
            {confirming ? t('vault.archiveConfirm') : t('vault.archive')}
          </TactileButton>
        ) : null}
      </div>
    </article>
  )
}
