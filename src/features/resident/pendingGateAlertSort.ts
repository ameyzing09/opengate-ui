import type { GateEntry } from '@src/core/api/gateSchemas'

/** CHILD_EXIT first, then newest pending by createdAt. */
export function sortPendingGateAlerts(items: GateEntry[]): GateEntry[] {
  return [...items].sort((a, b) => {
    const rank = (entry: GateEntry) =>
      entry.entryType === 'CHILD_EXIT' ? 0 : 1
    const byUrgency = rank(a) - rank(b)
    if (byUrgency !== 0) return byUrgency
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })
}
