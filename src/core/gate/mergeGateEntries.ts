import type { GateEntry } from '@src/core/api/gateSchemas'

export function mergeGateEntries(...lists: GateEntry[][]): GateEntry[] {
  const byKey = new Map<string, GateEntry>()
  for (const list of lists) {
    for (const entry of list) {
      byKey.set(entry.clientIdempotencyKey, entry)
    }
  }
  return [...byKey.values()].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  )
}
