import { useEffect, useId, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import type {
  CommitteeHandover,
  CommitteeOfficeRole,
  EligibleHandoverUser,
} from '@src/core/api/handoverSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { BottomSheet } from '@src/design-system/primitives/BottomSheet'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { TransferRoleFields } from '@src/features/handover/TransferRoleFields'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'

type Props = { open: boolean; onClose: () => void; onSaved: () => void }

export function TransferRoleSheet({ open, onClose, onSaved }: Props) {
  const { t } = useTranslation()
  const formId = useId()
  const [pending, setPending] = useState(false)

  return (
    <BottomSheet
      open={open}
      title={t('handover.transferSheetTitle')}
      onClose={onClose}
      footer={
        open ? (
          <TactileButton
            variant="primary"
            type="submit"
            form={formId}
            loading={pending}
            disabled={pending}
          >
            {t('handover.transferConfirm')}
          </TactileButton>
        ) : null
      }
    >
      {open ? (
        <TransferRoleForm
          formId={formId}
          pending={pending}
          setPending={setPending}
          onClose={onClose}
          onSaved={onSaved}
        />
      ) : null}
    </BottomSheet>
  )
}

function TransferRoleForm({
  formId,
  pending,
  setPending,
  onClose,
  onSaved,
}: {
  formId: string
  pending: boolean
  setPending: (v: boolean) => void
  onClose: () => void
  onSaved: () => void
}) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { handover, auth } = useAppServices()
  const [history, setHistory] = useState<CommitteeHandover[] | null>(null)
  const [eligible, setEligible] = useState<EligibleHandoverUser[] | null>(null)
  const [roleTransferred, setRoleTransferred] =
    useState<CommitteeOfficeRole>('SECRETARY')
  const [fromUserId, setFromUserId] = useState('')
  const [toUserId, setToUserId] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void Promise.all([handover.listTransfers(), handover.listEligibleUsers()])
      .then(([rows, users]) => {
        setHistory(rows)
        setEligible(users)
        setError(null)
      })
      .catch((err: unknown) => {
        setHistory([])
        setEligible([])
        setError(getApiErrorMessage(err))
      })
  }, [handover])

  const holderId = eligible?.find((u) => u.role === roleTransferred)?.id ?? ''
  const fromValue = fromUserId || holderId
  const toOptions =
    eligible?.filter((u) => u.id !== fromValue && u.id.length > 0) ?? []

  const loading = history === null || eligible === null
  const sessionId = auth.getProfile()?.id ?? ''

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (pending) return
    if (!fromValue || !toUserId || !note.trim()) {
      setError(t('treasurer.formInvalid'))
      return
    }
    const outgoingSelf = fromValue === sessionId
    setPending(true)
    try {
      await handover.createTransfer({
        roleTransferred,
        fromUserId: fromValue,
        toUserId,
        handoverNote: note.trim(),
      })
      onSaved()
      onClose()
      if (outgoingSelf) {
        await auth.logout()
        navigate('/auth/login', { replace: true })
      }
    } catch (err: unknown) {
      setError(getApiErrorMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      id={formId}
      className="flex flex-col gap-3 pb-4"
      onSubmit={(e) => void onSubmit(e)}
    >
      <p className="text-sm text-[var(--danger)]" role="alert">
        {t('handover.transferWarning')}
      </p>
      {loading ? <SkeletonList count={2} variant="row" /> : null}
      {error ? <InlineAlert message={error} /> : null}
      {history && history.length > 0 ? (
        <ul className="text-sm text-[var(--text-muted)]">
          {history.map((row) => (
            <li key={row.id}>
              {t(`handover.role.${row.roleTransferred}`)} · {row.effectiveAt}
            </li>
          ))}
        </ul>
      ) : null}
      <TransferRoleFields
        t={t}
        roleTransferred={roleTransferred}
        setRoleTransferred={(role) => {
          setRoleTransferred(role)
          setFromUserId('')
          setToUserId('')
        }}
        fromUserId={fromValue}
        setFromUserId={setFromUserId}
        toUserId={toUserId}
        setToUserId={setToUserId}
        note={note}
        setNote={setNote}
        eligible={eligible ?? []}
        toOptions={toOptions}
      />
    </form>
  )
}
