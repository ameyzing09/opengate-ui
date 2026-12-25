import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import type { MeResponse } from '@src/core/api/authSchemas'
import { roleHomePath } from '@src/app/auth/roleHomePath'
import { useAppServices } from '@src/app/services/useAppServices'

export function RequireRole({
  allow,
  children,
}: {
  allow: MeResponse['role'][]
  children: ReactNode
}) {
  const { auth } = useAppServices()
  const role = auth.getRole()
  if (!role) return null
  if (!allow.includes(role)) {
    return <Navigate to={roleHomePath(role)} replace />
  }
  return children
}
