import type { TFunction } from 'i18next'
import type {
  CommitteeOfficeRole,
  EligibleHandoverUser,
} from '@src/core/api/handoverSchemas'

const roles: CommitteeOfficeRole[] = ['CHAIRMAN', 'SECRETARY', 'TREASURER']

export function TransferRoleFields(props: {
  t: TFunction
  roleTransferred: CommitteeOfficeRole
  setRoleTransferred: (r: CommitteeOfficeRole) => void
  fromUserId: string
  setFromUserId: (v: string) => void
  toUserId: string
  setToUserId: (v: string) => void
  note: string
  setNote: (v: string) => void
  eligible: EligibleHandoverUser[]
  toOptions: EligibleHandoverUser[]
}) {
  const memberLabel = (u: EligibleHandoverUser) =>
    props.t('handover.memberOption', {
      name: u.displayName,
      flat: u.flatLabel ?? props.t(`handover.role.${u.role}`),
    })
  return (
    <>
      <label className="flex flex-col gap-2 text-sm">
        <span>{props.t('handover.roleLabel')}</span>
        <select
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
          value={props.roleTransferred}
          onChange={(e) =>
            props.setRoleTransferred(e.target.value as CommitteeOfficeRole)
          }
        >
          {roles.map((r) => (
            <option key={r} value={r}>
              {props.t(`handover.role.${r}`)}
            </option>
          ))}
        </select>
      </label>
      <MemberSelect
        label={props.t('handover.fromMember')}
        value={props.fromUserId}
        onChange={props.setFromUserId}
        users={props.eligible}
        formatLabel={memberLabel}
      />
      <MemberSelect
        label={props.t('handover.toMember')}
        value={props.toUserId}
        onChange={props.setToUserId}
        users={props.toOptions}
        formatLabel={memberLabel}
      />
      <label className="flex flex-col gap-2 text-sm">
        <span>{props.t('handover.note')}</span>
        <input
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
          value={props.note}
          onChange={(e) => props.setNote(e.target.value)}
        />
      </label>
    </>
  )
}

function MemberSelect({
  label,
  value,
  onChange,
  users,
  formatLabel,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  users: EligibleHandoverUser[]
  formatLabel: (u: EligibleHandoverUser) => string
}) {
  return (
    <label className="flex flex-col gap-2 text-sm">
      <span>{label}</span>
      <select
        className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] px-3"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="" disabled>
          —
        </option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {formatLabel(u)}
          </option>
        ))}
      </select>
    </label>
  )
}
