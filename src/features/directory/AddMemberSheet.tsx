import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { MemberRelation } from '@src/core/api/directorySchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { HelpdeskFormField } from '@src/features/helpdesk/HelpdeskFormField'
import { InlineAlert } from '@src/features/shared/InlineAlert'

const RELATIONS: MemberRelation[] = [
  'OWNER',
  'CO_OWNER',
  'SPOUSE',
  'CHILD',
  'PARENT',
  'TENANT',
  'OTHER',
]

type Props = {
  open: boolean
  flatId: string
  onClose: () => void
  onSaved: () => void
}

export function AddMemberSheet({ open, flatId, onClose, onSaved }: Props) {
  const { t } = useTranslation()
  const { directory } = useAppServices()
  const [fullName, setFullName] = useState('')
  const [relation, setRelation] = useState<MemberRelation>('SPOUSE')
  const [phone, setPhone] = useState('')
  const [isPrimary, setIsPrimary] = useState(false)
  const [isEmergency, setIsEmergency] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const submit = async () => {
    setSaving(true)
    setError(null)
    try {
      await directory.addMember(flatId, {
        fullName: fullName.trim(),
        relation,
        phone: phone.trim() || undefined,
        isPrimaryContact: isPrimary,
        isEmergencyContact: isEmergency,
      })
      onSaved()
      onClose()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <BottomSheet
      open={open}
      title={t('flatKyc.addMemberTitle')}
      onClose={onClose}
      footer={
        <TactileButton
          loading={saving}
          disabled={!fullName.trim()}
          onClick={() => void submit()}
        >
          {t('flatKyc.save')}
        </TactileButton>
      }
    >
      <div className="flex flex-col gap-3 pb-4">
        {error ? <InlineAlert message={error} /> : null}
        <HelpdeskFormField
          label={t('flatKyc.memberName')}
          value={fullName}
          onChange={setFullName}
        />
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-[var(--text-muted)]">
            {t('flatKyc.memberRelation')}
          </span>
          <select
            className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-sm"
            value={relation}
            onChange={(e) => setRelation(e.target.value as MemberRelation)}
          >
            {RELATIONS.map((r) => (
              <option key={r} value={r}>
                {t(`flatKyc.relation.${r}`)}
              </option>
            ))}
          </select>
        </label>
        <HelpdeskFormField
          label={t('flatKyc.memberPhone')}
          value={phone}
          onChange={setPhone}
        />
        <ToggleRow
          label={t('flatKyc.primaryContact')}
          checked={isPrimary}
          onChange={setIsPrimary}
        />
        <ToggleRow
          label={t('flatKyc.emergencyFlag')}
          checked={isEmergency}
          onChange={setIsEmergency}
        />
      </div>
    </BottomSheet>
  )
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <label className="flex min-h-[var(--touch-target)] items-center gap-3 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>{label}</span>
    </label>
  )
}
