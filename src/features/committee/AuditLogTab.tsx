import { useCallback, useState } from 'react'
import { useVisibilityPoll } from '@src/app/hooks/useVisibilityPoll'
import { useTranslation } from 'react-i18next'
import type { AuditLog } from '@src/core/api/communitySchemas'
import type { MeResponse } from '@src/core/api/authSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { useAppServices } from '@src/app/services/useAppServices'
import { InlineAlert } from '@src/features/shared/InlineAlert'
import { SkeletonList } from '@src/design-system/primitives/Skeleton'
import { TactileButton } from '@src/design-system/primitives/TactileButton'

type AuditLogTabProps = { active: boolean }

const ROLES: MeResponse['role'][] = [
  'CHAIRMAN',
  'SECRETARY',
  'TREASURER',
  'GUARD',
  'RESIDENT',
]

export function AuditLogTab({ active }: AuditLogTabProps) {
  const { t } = useTranslation()
  const { audit } = useAppServices()
  const [items, setItems] = useState<AuditLog[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [action, setAction] = useState<string | undefined>()
  const [actorRole, setActorRole] = useState<MeResponse['role'] | undefined>()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(
    async (nextPage: number, replace: boolean) => {
      if (!active) return
      try {
        const res = await audit.list({
          page: nextPage,
          limit: 15,
          action,
          actorRole,
        })
        setItems((prev) => (replace ? res.items : [...prev, ...res.items]))
        setTotal(res.total)
        setPage(res.page)
        setError(null)
      } catch (err: unknown) {
        setError(getApiErrorMessage(err))
      } finally {
        setLoading(false)
      }
    },
    [active, audit, action, actorRole],
  )

  useVisibilityPoll(active, 5000, () => void load(1, true))

  const hasMore = items.length < total

  return (
    <div className="flex flex-col gap-4 pb-8">
      <p className="text-xs font-semibold text-[var(--text-muted)]">
        {t('committee.auditReadOnly')}
      </p>
      <FilterChips
        action={action}
        actorRole={actorRole}
        onAction={setAction}
        onRole={setActorRole}
      />
      {loading && items.length === 0 ? <SkeletonList variant="card" /> : null}
      {error ? (
        <InlineAlert message={error} onRetry={() => void load(1, true)} />
      ) : null}
      {!error && items.length === 0 && !loading ? (
        <p className="text-sm text-[var(--text-muted)]">
          {t('committee.auditEmpty')}
        </p>
      ) : null}
      <ul className="flex flex-col gap-3">
        {items.map((row) => (
          <li key={row.id}>
            <AuditCard row={row} />
          </li>
        ))}
      </ul>
      {hasMore ? (
        <TactileButton
          variant="ghost"
          onClick={() => void load(page + 1, false)}
        >
          {t('committee.loadMore')}
        </TactileButton>
      ) : null}
    </div>
  )
}

function FilterChips({
  action,
  actorRole,
  onAction,
  onRole,
}: {
  action?: string
  actorRole?: MeResponse['role']
  onAction: (value: string | undefined) => void
  onRole: (value: MeResponse['role'] | undefined) => void
}) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-2 text-xs">
      <div className="flex flex-wrap gap-2">
        <Chip
          active={!action}
          label={t('committee.filterAll')}
          onClick={() => onAction(undefined)}
        />
        {['NOTICE_CREATED', 'POLL_CREATED', 'GATE_ENTRY'].map((key) => (
          <Chip
            key={key}
            active={action === key}
            label={t(`committee.action.${key}`)}
            onClick={() => onAction(key)}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Chip
          active={!actorRole}
          label={t('committee.filterAllRoles')}
          onClick={() => onRole(undefined)}
        />
        {ROLES.map((role) => (
          <Chip
            key={role}
            active={actorRole === role}
            label={role}
            onClick={() => onRole(role)}
          />
        ))}
      </div>
    </div>
  )
}

function Chip({
  active,
  label,
  onClick,
}: {
  active: boolean
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      className={`min-h-[var(--touch-target)] rounded-xl px-3 py-1 font-semibold ${
        active
          ? 'bg-[var(--accent)] text-[var(--bg-canvas)]'
          : 'bg-[var(--bg-elevated)]'
      }`}
      onClick={onClick}
    >
      {label}
    </button>
  )
}

function AuditCard({ row }: { row: AuditLog }) {
  const { t } = useTranslation()
  return (
    <article className="rounded-2xl bg-[var(--bg-surface)] p-4 text-sm">
      <p className="font-semibold">{row.action}</p>
      <p className="text-[var(--text-muted)]">{row.resource}</p>
      <p className="mt-1 text-xs text-[var(--text-muted)]">
        {row.actorRole ?? t('committee.unknownRole')} ·{' '}
        {formatWhen(row.createdAt)}
      </p>
    </article>
  )
}

function formatWhen(iso: string): string {
  return new Date(iso).toLocaleString()
}
