import { useEffect, useState } from 'react'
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
  const [identifier, setIdentifier] = useState('')
  const [secret, setSecret] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null)

  useEffect(() => {
    const state = location.state as LoginLocationState | null
    if (state?.authError) setErrorMessage(state.authError)
    if (state?.authNotice) setNoticeMessage(state.authNotice)
    if (state?.authError || state?.authNotice) {
      navigate(location.pathname, { replace: true, state: {} })
    }
  }, [location.pathname, location.state, navigate])

  const onSubmit = async () => {
    setLoading(true)
    setErrorMessage(null)
    setNoticeMessage(null)
    try {
      const profile = await auth.login({ identifier, secret })
      navigate(roleHomePath(profile.role), { replace: true })
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error) || t('auth.error'))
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
        errorMessage={errorMessage}
        noticeMessage={noticeMessage}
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
  onSubmit: () => void
}) {
  const { t } = useTranslation()
  return (
    <section className="mx-auto flex w-full max-w-sm flex-col gap-4 rounded-2xl bg-[var(--bg-surface)] p-4 shadow-sm">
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
          onKeyDown={(e) => {
            if (e.key === 'Enter') onSubmit()
          }}
        />
      </label>
      <TactileButton loading={loading} onClick={onSubmit}>
        {t('auth.submit')}
      </TactileButton>
    </section>
  )
}