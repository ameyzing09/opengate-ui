import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { GuestPass } from '@src/core/api/communitySchemas'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { GuestPassQr } from '@src/features/resident/passes/GuestPassQr'
import { shareGuestPass } from '@src/features/resident/passes/shareGuestPass'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type GuestPassCardProps = {
  pass: GuestPass
  onRevoke: (id: string) => Promise<void>
}

export function GuestPassCard({ pass, onRevoke }: GuestPassCardProps) {
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const payload = pass.qrPayload ?? `OPENGATE:PASS:${pass.id}`

  const share = async () => {
    setActionError(null)
    try {
      await shareGuestPass(pass, t('passes.shareTitle'))
    } catch {
      setActionError(t('passes.shareFailed'))
    }
  }

  const revoke = async () => {
    if (!window.confirm(t('passes.revokeConfirm'))) return
    setBusy(true)
    setActionError(null)
    try {
      await onRevoke(pass.id)
    } catch {
      setActionError(t('passes.revokeFailed'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="flex flex-col gap-3 rounded-2xl bg-[var(--bg-surface)] p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold">{pass.guestName}</h3>
        <span className="rounded-lg bg-[var(--bg-elevated)] px-2 py-1 text-xs">
          {t(`passes.status.${pass.status}`)}
        </span>
      </div>
      {pass.otpCode ? (
        <p className="text-center text-3xl font-bold tracking-[0.3em]">
          {pass.otpCode}
        </p>
      ) : null}
      <GuestPassQr payload={payload} label={t('passes.qrLabel')} />
      {actionError ? (
        <InlineAlert message={actionError} onRetry={() => void share()} />
      ) : null}
      <div className="grid grid-cols-2 gap-2">
        <TactileButton variant="ghost" onClick={() => void share()}>
          {t('passes.share')}
        </TactileButton>
        <TactileButton
          variant="ghost"
          loading={busy}
          onClick={() => void revoke()}
        >
          {t('passes.revoke')}
        </TactileButton>
      </div>
    </article>
  )
}
