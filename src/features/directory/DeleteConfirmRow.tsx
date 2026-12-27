import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type Props = {
  title: string
  subtitle?: string
  onDelete: () => Promise<void>
}

export function DeleteConfirmRow({ title, subtitle, onDelete }: Props) {
  const { t } = useTranslation()
  const [confirm, setConfirm] = useState(false)
  const [busy, setBusy] = useState(false)

  const remove = async () => {
    setBusy(true)
    try {
      await onDelete()
      setConfirm(false)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded-xl bg-[var(--bg-elevated)] p-3">
      <div>
        <p className="text-sm font-medium">{title}</p>
        {subtitle ? (
          <p className="text-xs text-[var(--text-muted)]">{subtitle}</p>
        ) : null}
      </div>
      {confirm ? (
        <div className="flex gap-2">
          <TactileButton
            variant="ghost"
            className="flex-1"
            disabled={busy}
            onClick={() => setConfirm(false)}
          >
            {t('flatKyc.cancel')}
          </TactileButton>
          <TactileButton
            className="flex-1"
            loading={busy}
            onClick={() => void remove()}
          >
            {t('flatKyc.confirmDelete')}
          </TactileButton>
        </div>
      ) : (
        <TactileButton variant="ghost" onClick={() => setConfirm(true)}>
          {t('flatKyc.delete')}
        </TactileButton>
      )}
    </div>
  )
}
