import { motion } from 'motion/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { snappy } from '@src/design-system/motion'
import type { GateEntry } from '@src/core/api/gateSchemas'
import type { FlatRow } from '@src/core/gate/FlatsDirectoryDb'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { useFlatsBootstrap } from '@src/features/gate/hooks/useFlatsBootstrap'
import { FlatPicker } from '@src/features/gate/components/FlatPicker'
import { GateEntryCard } from '@src/features/shared/GateEntryCard'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { LoadingLine } from '@src/features/shared/LoadingLine'

export function VerifyOtpPanel() {
  const { t } = useTranslation()
  const { gate, flats } = useAppServices()
  const flatsBoot = useFlatsBootstrap(flats)
  const [flat, setFlat] = useState<FlatRow | undefined>()
  const [otp, setOtp] = useState('')
  const [verifyError, setVerifyError] = useState<string | null>(null)
  const [verified, setVerified] = useState<GateEntry | null>(null)
  const [verifying, setVerifying] = useState(false)

  const verify = async () => {
    if (!flat || otp.length < 6) return
    setVerifying(true)
    setVerified(null)
    setVerifyError(null)
    try {
      const entry = await gate.verifyPass({ flatId: flat.flatId, otpCode: otp })
      setVerified(entry)
    } catch (err: unknown) {
      setVerifyError(getApiErrorMessage(err) || t('gate.invalidOtp'))
    } finally {
      setVerifying(false)
    }
  }

  if (flatsBoot.loading) return <LoadingLine />

  return (
    <VerifyOtpForm
      flat={flat}
      otp={otp}
      flatsError={flatsBoot.error}
      verifyError={verifyError}
      verified={verified}
      verifying={verifying}
      onFlat={setFlat}
      onOtp={setOtp}
      onVerify={() => void verify()}
      onRetryFlats={() => void flatsBoot.refresh()}
    />
  )
}

type VerifyOtpFormProps = {
  flat: FlatRow | undefined
  otp: string
  flatsError: string | null
  verifyError: string | null
  verified: GateEntry | null
  verifying: boolean
  onFlat: (row: FlatRow) => void
  onOtp: (v: string) => void
  onVerify: () => void
  onRetryFlats: () => void
}

function VerifyOtpForm({
  flat,
  otp,
  flatsError,
  verifyError,
  verified,
  verifying,
  onFlat,
  onOtp,
  onVerify,
  onRetryFlats,
}: VerifyOtpFormProps) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-4">
      {flatsError ? (
        <InlineAlert message={flatsError} onRetry={onRetryFlats} />
      ) : null}
      <FlatPicker value={flat?.flatId} onPick={onFlat} />
      <OtpField error={verifyError} value={otp} onChange={onOtp} />
      {verifyError ? (
        <InlineAlert message={verifyError} onRetry={onVerify} />
      ) : null}
      <TactileButton loading={verifying} onClick={onVerify}>
        {t('gate.verify')}
      </TactileButton>
      {verified ? <VerifiedEntry entry={verified} /> : null}
    </div>
  )
}

function OtpField({
  error,
  value,
  onChange,
}: {
  error: string | null
  value: string
  onChange: (v: string) => void
}) {
  const { t } = useTranslation()
  return (
    <motion.input
      animate={
        error
          ? { transform: 'translateX(-8px)' }
          : { transform: 'translateX(0)' }
      }
      transition={snappy}
      className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-center text-2xl tracking-widest"
      inputMode="numeric"
      pattern="[0-9]*"
      maxLength={6}
      placeholder={t('gate.otp')}
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
      aria-invalid={error ? true : undefined}
    />
  )
}

function VerifiedEntry({ entry }: { entry: GateEntry }) {
  const { t } = useTranslation()
  return (
    <div className="rounded-2xl border border-[var(--success)] p-2">
      <p className="mb-2 text-sm font-semibold text-[var(--success)]">
        {t('gate.verified')}
      </p>
      <GateEntryCard entry={entry} />
    </div>
  )
}
