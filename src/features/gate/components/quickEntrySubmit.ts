import type { GateEntry } from '@src/core/api/gateSchemas'
import type { CreateEntryResult, GateService } from '@src/core/gate/GateService'
import type { FlatRow } from '@src/core/gate/FlatsDirectoryDb'
import type { components } from '@src/generated/api-types'
import { formatFlatLabel } from '@src/features/shared/formatFlatLabel'

type EntryType = components['schemas']['CreateGateEntryDto']['entryType']
type Partner = components['schemas']['CreateGateEntryDto']['deliveryPartner']

export type QuickEntryFields = {
  flat: FlatRow
  entryType: EntryType
  visitorName: string
  partner?: Partner
  vehicle: string
  photoBlob: Blob | null
  online: boolean
}

export type QuickEntryOutcome = {
  entry: GateEntry
  photoSkippedOffline: boolean
  mode: CreateEntryResult['mode']
}

export async function submitQuickEntry(
  gate: GateService,
  fields: QuickEntryFields,
): Promise<QuickEntryOutcome> {
  let photoObjectKey: string | undefined
  let photoSkippedOffline = false
  if (fields.photoBlob) {
    if (!fields.online) {
      photoSkippedOffline = true
    } else {
      photoObjectKey = await gate.uploadVisitorPhoto(fields.photoBlob)
    }
  }
  const result = await gate.createEntry({
    flatId: fields.flat.flatId,
    flatNumber: formatFlatLabel(fields.flat.wing, fields.flat.flatNumber),
    entryType: fields.entryType,
    visitorName:
      fields.entryType === 'DELIVERY'
        ? undefined
        : fields.visitorName || undefined,
    deliveryPartner:
      fields.entryType === 'DELIVERY' ? fields.partner : undefined,
    vehicleNumber: fields.vehicle || undefined,
    photoObjectKey,
    clientCapturedAt: new Date().toISOString(),
  })
  return {
    entry: {
      ...result.entry,
      wing: fields.flat.wing,
      flatNumber: fields.flat.flatNumber,
    },
    photoSkippedOffline,
    mode: result.mode,
  }
}
