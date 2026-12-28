import type { MaintenanceBillStatus } from '@src/core/api/ledgerSchemas'
import type { BadgeTone } from '@src/design-system/primitives/Badge'

export function billStatusTone(status: MaintenanceBillStatus): BadgeTone {
  if (status === 'PAID') return 'success'
  if (status === 'PARTIAL') return 'warning'
  if (status === 'OVERDUE') return 'danger'
  return 'accent'
}
