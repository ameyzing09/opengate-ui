import {
  flatDirectoryItemSchema,
  flatsDirectoryResponseSchema,
  type FlatDirectoryItem,
} from '@src/core/api/gateSchemas'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import { createFlatsDb, type FlatRow } from '@src/core/gate/FlatsDirectoryDb'

export class FlatDirectoryCacheService {
  private readonly db = createFlatsDb()

  constructor(private readonly http: IHttpClient) {}

  async syncFromNetwork(): Promise<FlatDirectoryItem[]> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/gate/flats-directory',
      method: 'GET',
    })
    const parsed = flatsDirectoryResponseSchema.parse(data)
    const rows: FlatRow[] = parsed.items.map((item) => ({
      ...flatDirectoryItemSchema.parse(item),
      directoryUpdatedAt: parsed.updatedAt,
    }))
    await this.db.transaction('rw', this.db.flats, async () => {
      await this.db.flats.clear()
      await this.db.flats.bulkAdd(rows)
    })
    return parsed.items
  }

  async listWings(): Promise<string[]> {
    const rows = await this.db.flats.toArray()
    const wings = new Set(rows.map((r) => r.wing))
    return [...wings].sort()
  }

  async searchFlats(query: string, wing?: string): Promise<FlatRow[]> {
    const q = query.trim().toLowerCase()
    let rows = await this.db.flats.toArray()
    if (wing) rows = rows.filter((r) => r.wing === wing)
    if (!q) return rows.sort((a, b) => a.flatNumber.localeCompare(b.flatNumber))
    return rows
      .filter((r) => r.flatNumber.toLowerCase().includes(q))
      .sort((a, b) => a.flatNumber.localeCompare(b.flatNumber))
  }

  async getByFlatId(flatId: string): Promise<FlatRow | undefined> {
    return this.db.flats.get(flatId)
  }
}
