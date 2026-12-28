import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import { AppShell } from '@src/design-system/primitives/AppShell'
import { TactileButton } from '@src/design-system/primitives/TactileButton'
import { roleHomePath } from '@src/app/auth/roleHomePath'
import { useAppServices } from '@src/app/services/useAppServices'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { LanguagePills } from '@src/features/auth/components/LanguagePills'
import { AuthFeedbackBanner } from '@src/features/auth/components/AuthFeedbackBanner'

type LoginLocationState = {
  authError?: string
  authNotice?: string
}

export default function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const { auth } = useAppServices()
  const routeState = location.state as LoginLocationState | null
  const [identifier, setIdentifier] = useState('')
  const [secret, setSecret] = useState('')
  const [loading, setLoading] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null)
  const errorMessage = formError ?? routeState?.authError ?? null
  const displayNotice = noticeMessage ?? routeState?.authNotice ?? null

  const clearRouteFlash = () => {
    if (routeState?.authError || routeState?.authNotice) {
      navigate(location.pathname, { replace: true, state: {} })
    }
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (loading) return
    setLoading(true)
    setNoticeMessage(null)
    setFormError(null)
    clearRouteFlash()
    try {
      const profile = await auth.login({ identifier, secret })
      navigate(roleHomePath(profile.role), { replace: true })
    } catch (error: unknown) {
      setFormError(getApiErrorMessage(error) || t('auth.error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AppShell
      showAccountControl={false}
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
        errorMessage={errorMessage}
        noticeMessage={displayNotice}
        onIdentifier={setIdentifier}
        onSecret={setSecret}
        onSubmit={(event) => void onSubmit(event)}
      />
    </AppShell>
  )
}

function LoginForm({
  identifier,
  secret,
  loading,
  errorMessage,
  noticeMessage,
  onIdentifier,
  onSecret,
  onSubmit,
}: {
  identifier: string
  secret: string
  loading: boolean
  errorMessage: string | null
  noticeMessage: string | null
  onIdentifier: (v: string) => void
  onSecret: (v: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}) {
  const { t } = useTranslation()
  return (
    <form
      className="mx-auto flex w-full max-w-sm flex-col gap-4 rounded-2xl bg-[var(--bg-surface)] p-4 shadow-sm"
      onSubmit={onSubmit}
      noValidate
    >
      {errorMessage ? <AuthFeedbackBanner message={errorMessage} /> : null}
      {noticeMessage ? (
        <p
          role="status"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-muted)]"
        >
          {noticeMessage}
        </p>
      ) : null}
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-[var(--text-muted)]">{t('auth.identifier')}</span>
        <input
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3"
          value={identifier}
          onChange={(e) => onIdentifier(e.target.value)}
          autoComplete="username"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-[var(--text-muted)]">{t('auth.secret')}</span>
        <input
          type="password"
          className="min-h-[var(--touch-target)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3"
          value={secret}
          onChange={(e) => onSecret(e.target.value)}
          autoComplete="current-password"
        />
      </label>
      <TactileButton type="submit" loading={loading} disabled={loading}>
        {t('auth.submit')}
      </TactileButton>
    </form>
  )
}
