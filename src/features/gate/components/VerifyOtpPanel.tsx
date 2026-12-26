import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { snappy } from '@src/design-system/motion'
import type { GateEntry } from '@src/core/api/gateSchemas'
import type { FlatRow } from '@src/core/gate/FlatsDirectoryDb'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { FlatPicker } from '@src/features/gate/components/FlatPicker'
import { GateEntryCard } from '@src/features/shared/GateEntryCard'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { InlineAlert } from '@src/features/shared/InlineAlert'

export function VerifyOtpPanel() {
  const { t } = useTranslation()
  const { gate, flats } = useAppServices()
  const [flat, setFlat] = useState<FlatRow | undefined>()
  const [otp, setOtp] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [verified, setVerified] = useState<GateEntry | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    void flats.syncFromNetwork().catch(() => undefined)
  }, [flats])

  const verify = async () => {
    if (!flat || otp.length < 6) return
    setLoading(true)
    setVerified(null)
    setError(null)
    try {
      const entry = await gate.verifyPass({ flatId: flat.flatId, otpCode: otp })
      setVerified(entry)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err) || t('gate.invalidOtp'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <FlatPicker value={flat?.flatId} onPick={setFlat} />
      <motion.input
        animate={
          error
            ? { transform: 'translateX(-8px)' }
            : { transform: 'translateX(0)' }
        }
        transition={snappy}
        className="min-h-[var(--tap-min)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-center text-2xl tracking-widest"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={6}
        placeholder={t('gate.otp')}
        value={otp}
        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
      />
      {error ? (
        <InlineAlert message={error} onRetry={() => void verify()} />
      ) : null}
      <TactileButton loading={loading} onClick={() => void verify()}>
        {t('gate.verify')}
      </TactileButton>
      {verified ? (
        <div className="rounded-2xl border border-[var(--success)] p-2">
          <p className="mb-2 text-sm font-semibold text-[var(--success)]">
            {t('gate.verified')}
          </p>
          <GateEntryCard entry={verified} />
        </div>
      ) : null}
    </div>
  )
}
