import Dexie, { type Table } from 'dexie'
import type { FlatDirectoryItem } from '@src/core/api/gateSchemas'

export type FlatRow = FlatDirectoryItem & { directoryUpdatedAt: string }

class FlatsDb extends Dexie {
  flats!: Table<FlatRow, string>

  constructor(name = 'opengate-flats') {
    super(name)
    this.version(1).stores({
      flats: 'flatId, wing, flatNumber',
    })
  }
}

export function createFlatsDb(name?: string): FlatsDb {
  return new FlatsDb(name)
}
