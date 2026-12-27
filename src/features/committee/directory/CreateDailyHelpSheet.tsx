import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import type { DailyHelpStaff } from '@src/core/api/dailyHelpSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { GuestPassQr } from '@src/features/resident/passes/GuestPassQr'
import { InlineAlert } from '@src/features/shared/InlineAlert'

type CreateDailyHelpSheetProps = {
  open: boolean
  onClose: () => void
  onCreated: () => void
}

export function CreateDailyHelpSheet({
  open,
  onClose,
  onCreated,
}: CreateDailyHelpSheetProps) {
  const { t } = useTranslation()
  const { dailyHelp } = useAppServices()
  const [fullName, setFullName] = useState('')
  const [role, setRole] = useState<DailyHelpStaff['role']>('MAID')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [created, setCreated] = useState<DailyHelpStaff | null>(null)

  const closeSheet = () => {
    setCreated(null)
    setFullName('')
    setError(null)
    onClose()
  }

  const submit = async () => {
    if (!fullName.trim()) return
    setBusy(true)
    setError(null)
    try {
      const staff = await dailyHelp.create({ fullName: fullName.trim(), role })
      setCreated(staff)
      onCreated()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <BottomSheet
      open={open}
      title={t('directory.addStaff')}
      onClose={closeSheet}
      footer={
        created ? undefined : (
          <TactileButton
            loading={busy}
            disabled={!fullName.trim()}
            className="w-full"
            onClick={() => void submit()}
          >
            {t('directory.registerStaff')}
          </TactileButton>
        )
      }
    >
      <div className="flex flex-col gap-3 pb-2">
        {error ? (
          <InlineAlert message={error} onRetry={() => void submit()} />
        ) : null}
        {created ? (
          <StaffCredentials staff={created} />
        ) : (
          <StaffForm
            fullName={fullName}
            role={role}
            onName={setFullName}
            onRole={setRole}
          />
        )}
      </div>
    </BottomSheet>
  )
}

function StaffForm(props: {
  fullName: string
  role: DailyHelpStaff['role']
  onName: (v: string) => void
  onRole: (v: DailyHelpStaff['role']) => void
}) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-3">
      <input
        className="min-h-[var(--touch-target)] rounded-xl bg-[var(--bg-elevated)] px-3"
        value={props.fullName}
        onChange={(e) => props.onName(e.target.value)}
        placeholder={t('directory.staffName')}
      />
      <select
        className="min-h-[var(--touch-target)] rounded-xl bg-[var(--bg-elevated)] px-3"
        value={props.role}
        onChange={(e) => props.onRole(e.target.value as DailyHelpStaff['role'])}
      >
        {(
          ['MAID', 'COOK', 'DRIVER', 'NANNY', 'GARDENER', 'OTHER'] as const
        ).map((r) => (
          <option key={r} value={r}>
            {t(`dailyHelp.role.${r}`)}
          </option>
        ))}
      </select>
    </div>
  )
}

function StaffCredentials({ staff }: { staff: DailyHelpStaff }) {
  const { t } = useTranslation()
  const qr = staff.qrPayload ?? ''
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-[var(--text-muted)]">{staff.fullName}</p>
      {staff.pinCode ? (
        <p className="text-2xl font-bold tracking-[0.25em]">{staff.pinCode}</p>
      ) : null}
      {qr ? <GuestPassQr payload={qr} label={t('directory.staffQr')} /> : null}
    </div>
  )
}
