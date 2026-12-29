import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAppServices } from '@src/app/services/useAppServices'
import { AppLoadingScreen } from '@src/design-system/primitives/AppLoadingScreen'
import type { MeResponse } from '@src/core/api/authSchemas'
import { getApiErrorMessage } from '@src/core/http/apiErrorMessage'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const { auth } = useAppServices()
  const location = useLocation()
  const [profile, setProfile] = useState<MeResponse | null>(() =>
    auth.getProfile(),
  )
  const [checking, setChecking] = useState(() => auth.getProfile() === null)
  const [sessionError, setSessionError] = useState<string | null>(null)

  useEffect(() => {
    if (auth.getProfile()) return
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

  if (checking) return <AppLoadingScreen />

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
