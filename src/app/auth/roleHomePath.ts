import type { MeResponse } from '@src/core/api/authSchemas'

export function roleHomePath(role: MeResponse['role']): string {
  if (role === 'GUARD') return '/gate'
  if (role === 'RESIDENT') return '/home'
  return '/committee'
}
