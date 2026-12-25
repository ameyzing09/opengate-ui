import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAppServices } from '@src/app/services/useAppServices'
import type { MeResponse } from '@src/core/api/authSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const { auth } = useAppServices()
  const location = useLocation()
  const [profile, setProfile] = useState<MeResponse | null>(null)
  const [checking, setChecking] = useState(true)
  const [sessionError, setSessionError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void auth
      .ensureProfile()
      .then((me) => {
        if (active) {
          setProfile(me)
          setChecking(false)
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setSessionError(getApiErrorMessage(error))
          setChecking(false)
        }
      })
    return () => {
      active = false
    }
  }, [auth])

  if (checking) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-[var(--bg-canvas)] px-6 text-center text-[var(--text-muted)]">
        <p>{t('auth.checkingSession')}</p>
      </main>
    )
  }

  if (sessionError) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ authError: sessionError, from: location.pathname }}
      />
    )
  }

  if (!profile) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          authNotice: t('auth.sessionExpired'),
          from: location.pathname,
        }}
      />
    )
  }

  return children
}
