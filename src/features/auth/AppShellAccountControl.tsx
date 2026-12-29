import { User } from 'lucide-react'
import { useState, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppServices } from '@src/app/services/useAppServices'
import { AccountSheet } from '@src/features/auth/AccountSheet'

function AccountNameWideOnly({ name }: { name: string }) {
  const wide = useSyncExternalStore(
    (onStoreChange) => {
      const mq = window.matchMedia('(min-width: 640px)')
      mq.addEventListener('change', onStoreChange)
      return () => mq.removeEventListener('change', onStoreChange)
    },
    () => window.matchMedia('(min-width: 640px)').matches,
    () => false,
  )
  if (!wide) return null
  return (
    <span className="max-w-[8rem] truncate text-xs font-medium">{name}</span>
  )
}

export function AppShellAccountControl() {
  const { t } = useTranslation()
  const { auth } = useAppServices()
  const profile = auth.getProfile()
  const [open, setOpen] = useState(false)

  if (!profile) return null

  return (
    <>
      <button
        type="button"
        data-testid="app-shell-account"
        aria-label={t('account.openMenu')}
        onClick={() => setOpen(true)}
        className="inline-flex min-h-[var(--touch-target)] min-w-[var(--touch-target)] shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 text-[var(--text-primary)] sm:min-w-0 sm:px-3"
      >
        <User className="size-5 shrink-0" aria-hidden />
        <AccountNameWideOnly name={profile.displayName} />
      </button>
      <AccountSheet open={open} onClose={() => setOpen(false)} />
    </>
  )
}
