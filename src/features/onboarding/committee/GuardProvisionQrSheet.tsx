import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppServices } from '@src/app/services/useAppServices'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { SkeletonRow } from '@src/design-system/primitives/Skeleton'
import { OfflineSvgQr } from '@src/features/onboarding/OfflineSvgQr'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type Props = {
  open: boolean
  guardId: string | null
  guardName: string
  onClose: () => void
}

export function GuardProvisionQrSheet({
  open,
  guardId,
  guardName,
  onClose,
}: Props) {
  const { t } = useTranslation()

  return (
    <BottomSheet
      open={open}
      title={t('onboarding.guards.qrTitle', { name: guardName })}
      onClose={onClose}
    >
      {open && guardId ? (
        <GuardProvisionQrBody
          key={guardId}
          guardId={guardId}
          guardName={guardName}
        />
      ) : null}
    </BottomSheet>
  )
}

function GuardProvisionQrBody({
  guardId,
  guardName,
}: {
  guardId: string
  guardName: string
}) {
  const { t } = useTranslation()
  const { onboarding } = useAppServices()
  const [payload, setPayload] = useState<string | null>(null)
  const [expiresAt, setExpiresAt] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [secondsLeft, setSecondsLeft] = useState(0)

  useEffect(() => {
    let alive = true
    void onboarding
      .issueGuardProvisionQr(guardId)
      .then((res) => {
        if (!alive) return
        setPayload(res.guardQrPayload)
        setExpiresAt(res.expiresAt)
      })
      .catch((err: unknown) => {
        if (alive) setError(getApiErrorMessage(err))
      })
    return () => {
      alive = false
    }
  }, [guardId, onboarding])

  useEffect(() => {
    if (!expiresAt) return
    const tick = () => {
      const left = Math.max(
        0,
        Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000),
      )
      setSecondsLeft(left)
    }
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [expiresAt])

  if (error) return <InlineAlert message={error} />
  if (!payload) return <SkeletonRow />
  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-sm tabular-nums text-[var(--warning)]">
        {t('onboarding.guards.countdown', { seconds: secondsLeft })}
      </p>
      <OfflineSvgQr payload={payload} label={guardName} sizeClass="h-48 w-48" />
      <p className="text-center text-sm text-[var(--text-muted)]">
        {t('onboarding.guards.securityNote')}
      </p>
    </div>
  )
}
