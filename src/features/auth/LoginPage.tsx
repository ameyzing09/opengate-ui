import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import { AppShell } from '@src/design-system/primitives/AppShell'
import {
  prefetchAllRoleHomeChunks,
  prefetchRoleHomeChunk,
} from '@src/app/auth/prefetchRoleHome'
import { roleHomePath } from '@src/app/auth/roleHomePath'
import { useAppServices } from '@src/app/services/useAppServices'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'
import { LanguagePills } from '@src/features/auth/components/LanguagePills'
import { LoginForm } from '@src/features/auth/components/LoginForm'
import { LoginGateGraphic } from '@src/features/auth/components/LoginGateGraphic'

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
    prefetchAllRoleHomeChunks()
    try {
      const profile = await auth.login({ identifier, secret })
      prefetchRoleHomeChunk(profile.role)
      navigate(roleHomePath(profile.role), { replace: true })
    } catch (error: unknown) {
      setFormError(getApiErrorMessage(error) || t('auth.error'))
      setLoading(false)
    }
  }

  return (
    <AppShell showAccountControl={false}>
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-4 pt-3">
        <div className="flex justify-end">
          <LanguagePills />
        </div>
        <div className="my-auto flex flex-col gap-6">
          <LoginHero />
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
        </div>
      </div>
    </AppShell>
  )
}

function LoginHero() {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-4 px-2">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl leading-tight font-extrabold tracking-tight">
          {t('auth.loginTitle')}
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          {t('auth.loginSubtitle')}
        </p>
      </div>
      <LoginGateGraphic />
    </div>
  )
}
