import type { MeResponse } from '@src/core/api/authSchemas'

/** Warm the lazy route chunk for the signed-in role before navigation. */
export function prefetchRoleHomeChunk(role: MeResponse['role']): void {
  if (role === 'GUARD') void import('@src/features/gate/GateConsolePage')
  else if (role === 'RESIDENT') {
    void import('@src/features/resident/ResidentHomePage')
  } else void import('@src/features/committee/CommitteePage')
}

/** Kick off all role homes during login submit (small chunks, parallel). */
export function prefetchAllRoleHomeChunks(): void {
  void import('@src/features/gate/GateConsolePage')
  void import('@src/features/resident/ResidentHomePage')
  void import('@src/features/committee/CommitteePage')
}
