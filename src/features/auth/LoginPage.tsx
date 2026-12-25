import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { AppShell } from '@src/design-system/primitives/AppShell'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { roleHomePath } from '@src/app/auth/roleHomePath'
import { useAppServices } from '@src/app/services/useAppServices'
import { LanguagePills } from '@src/features/auth/components/LanguagePills'

export default function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { auth } = useAppServices()
  const [identifier, setIdentifier] = useState('')
  const [secret, setSecret] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)

  const onSubmit = async () => {
    setLoading(true)
    setError(false)
    try {
      const profile = await auth.login({ identifier, secret })
      navigate(roleHomePath(profile.role), { replace: true })
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AppShell
      header={
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-lg font-semibold">{t('auth.loginTitle')}</h1>
          <LanguagePills />
        </div>
      }
    >
      <LoginForm
        identifier={identifier}
        secret={secret}
        loading={loading}
        error={error}
        onIdentifier={setIdentifier}
        onSecret={setSecret}
        onSubmit={() => void onSubmit()}
      />
    </AppShell>
  )
}

function LoginForm({
  identifier,
  secret,
  loading,
  error,
  onIdentifier,
  onSecret,
  onSubmit,
}: {
  identifier: string
  secret: string
  loading: boolean
  error: boolean
  onIdentifier: (v: string) => void
  onSecret: (v: string) => void
  onSubmit: () => void
}) {
  const { t } = useTranslation()
  return (
    <section className="mx-auto flex w-full max-w-sm flex-col gap-4 rounded-2xl bg-[var(--bg-surface)] p-4 shadow-sm">
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-[var(--text-muted)]">{t('auth.identifier')}</span>
        <input
          className="min-h-[var(--tap-min)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3"
          value={identifier}
          onChange={(e) => onIdentifier(e.target.value)}
          autoComplete="username"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-[var(--text-muted)]">{t('auth.secret')}</span>
        <input
          type="password"
          className="min-h-[var(--tap-min)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3"
          value={secret}
          onChange={(e) => onSecret(e.target.value)}
          autoComplete="current-password"
        />
      </label>
      {error ? (
        <p className="text-sm text-[var(--danger)]">{t('auth.error')}</p>
      ) : null}
      <TactileButton loading={loading} onClick={onSubmit}>
        {t('auth.submit')}
      </TactileButton>
    </section>
  )
}
