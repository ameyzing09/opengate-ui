import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAppServices } from '@src/app/services/useAppServices'
import type { MeResponse } from '@src/core/api/authSchemas'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { auth } = useAppServices()
  const location = useLocation()
  const [profile, setProfile] = useState<MeResponse | null | undefined>(
    undefined,
  )

  useEffect(() => {
    void auth.ensureProfile().then(setProfile)
  }, [auth])

  if (profile === undefined) return null
  if (!profile) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return children
}
