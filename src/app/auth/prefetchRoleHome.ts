import type { MeResponse } from '@src/core/api/authSchemas'
import { importWithChunkRecovery } from '@src/app/routes/chunkLoadRecovery'

/** Warm the lazy route chunk for the signed-in role before navigation. */
export function prefetchRoleHomeChunk(role: MeResponse['role']): void {
  if (role === 'GUARD') {
    void importWithChunkRecovery(
      () => import('@src/features/gate/GateConsolePage'),
    )
  } else if (role === 'RESIDENT') {
    void importWithChunkRecovery(
      () => import('@src/features/resident/ResidentHomePage'),
    )
  } else {
    void importWithChunkRecovery(
      () => import('@src/features/committee/CommitteePage'),
    )
  }
}

/** Kick off all role homes during login submit (small chunks, parallel). */
export function prefetchAllRoleHomeChunks(): void {
  void importWithChunkRecovery(
    () => import('@src/features/gate/GateConsolePage'),
  )
  void importWithChunkRecovery(
    () => import('@src/features/resident/ResidentHomePage'),
  )
  void importWithChunkRecovery(
    () => import('@src/features/committee/CommitteePage'),
  )
}
