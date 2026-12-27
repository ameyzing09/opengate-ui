import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type {
  CommitteeHandover,
  CommitteeOfficeRole,
} from '@src/core/api/handoverSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { LoadingLine } from '@src/features/shared/LoadingLine'

type Props = { open: boolean; onClose: () => void; onSaved: () => void }

const roles: CommitteeOfficeRole[] = ['CHAIRMAN', 'SECRETARY', 'TREASURER']

export function TransferRoleSheet({ open, onClose, onSaved }: Props) {
  const { t } = useTranslation()
  const { handover, auth } = useAppServices()
  const [history, setHistory] = useState<CommitteeHandover[] | null>(null)
  const [roleTransferred, setRoleTransferred] =
    useState<CommitteeOfficeRole>('SECRETARY')
  const [fromUserId, setFromUserId] = useState(
    () => auth.getProfile()?.id ?? '',
  )
  const [toUserId, setToUserId] = useState('')
  const [note, setNote] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    void handover
      .listTransfers()
      .then((rows) => {
        setHistory(rows)
        setError(null)
      })
      .catch((err: unknown) => {
        setHistory([])
        setError(getApiErrorMessage(err))
      })
  }, [open, handover])

  const loading = open && history === null

  const submit = async () => {
    if (!fromUserId.trim() || !toUserId.trim() || !note.trim()) {
      setError(t('treasurer.formInvalid'))
      return
    }
    setPending(true)
    try {
      await handover.createTransfer({
        roleTransferred,
        fromUserId: fromUserId.trim(),
        toUserId: toUserId.trim(),
        handoverNote: note.trim(),
      })
      onSaved()
      onClose()
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <BottomSheet
      open={open}
      title={t('handover.transferSheetTitle')}
      onClose={onClose}
      footer={
        <TactileButton
          variant="primary"
          disabled={pending}
          onClick={() => void submit()}
        >
          {t('handover.transferConfirm')}
        </TactileButton>
      }
    >
      <TransferFormBody
        loading={loading}
        error={error}
        history={history}
        roleTransferred={roleTransferred}
        setRoleTransferred={setRoleTransferred}
        fromUserId={fromUserId}
        setFromUserId={setFromUserId}
        toUserId={toUserId}
        setToUserId={setToUserId}
        note={note}
        setNote={setNote}
        t={t}
      />
    </BottomSheet>
  )
}

function TransferFormBody(props: {
  loading: boolean
  error: string | null
  history: CommitteeHandover[] | null
  roleTransferred: CommitteeOfficeRole
  setRoleTransferred: (r: CommitteeOfficeRole) => void
  fromUserId: string
  setFromUserId: (v: string) => void
  toUserId: string
  setToUserId: (v: string) => void
  note: string
  setNote: (v: string) => void
  t: (k: string) => string
}) {
  const { t } = props
  return (
    <div className="flex flex-col gap-3 pb-4">
      <p className="text-sm text-[var(--danger)]" role="alert">
        {t('handover.transferWarning')}
      </p>
      {props.loading ? <LoadingLine /> : null}
      {props.error ? <InlineAlert message={props.error} /> : null}
      {props.history && props.history.length > 0 ? (
        <ul className="text-sm text-[var(--text-muted)]">
          {props.history.map((row) => (
            <li key={row.id}>
              {t(`handover.role.${row.roleTransferred}`)} · {row.effectiveAt}
            </li>
          ))}
        </ul>
      ) : null}
      <label className="flex flex-col gap-2 text-sm">
        <span>{t('handover.roleLabel')}</span>
        <select
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
          value={props.roleTransferred}
          onChange={(e) =>
            props.setRoleTransferred(e.target.value as CommitteeOfficeRole)
          }
        >
          {roles.map((r) => (
            <option key={r} value={r}>
              {t(`handover.role.${r}`)}
            </option>
          ))}
        </select>
      </label>
      <TextInput
        label={t('handover.fromUserId')}
        value={props.fromUserId}
        onChange={props.setFromUserId}
      />
      <TextInput
        label={t('handover.toUserId')}
        value={props.toUserId}
        onChange={props.setToUserId}
      />
      <TextInput
        label={t('handover.note')}
        value={props.note}
        onChange={props.setNote}
      />
    </div>
  )
}

function TextInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <label className="flex flex-col gap-2 text-sm">
      <span>{label}</span>
      <input
        className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}
