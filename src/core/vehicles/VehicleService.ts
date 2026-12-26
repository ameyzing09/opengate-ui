import { vehicleSchema, type Vehicle } from '@src/core/api/vehicleSchemas'
import { wrappedListSchema } from '@src/core/http/wrappedListSchema'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'

const vehicleListResponseSchema = wrappedListSchema(vehicleSchema)
import type { components } from '@src/generated/api-types'

type CreateVehicleDto = components['schemas']['CreateVehicleDto']
type UpdateVehicleDto = components['schemas']['UpdateVehicleDto']

export class VehicleService {
  constructor(private readonly http: IHttpClient) {}

  async search(query: string): Promise<Vehicle[]> {
    const qs = new URLSearchParams({ q: query.trim() })
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/vehicles/search?${qs}`,
      method: 'GET',
    })
    return vehicleListResponseSchema.parse(data).data
  }

  async listMyFlat(): Promise<Vehicle[]> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/vehicles/my-flat',
      method: 'GET',
    })
    return vehicleListResponseSchema.parse(data).data
  }

  async create(dto: CreateVehicleDto): Promise<Vehicle> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/vehicles',
      method: 'POST',
      body: dto,
    })
    return vehicleSchema.parse(data)
  }

  async update(id: string, dto: UpdateVehicleDto): Promise<Vehicle> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/vehicles/${id}`,
      method: 'PATCH',
      body: dto,
    })
    return vehicleSchema.parse(data)
  }

  async remove(id: string): Promise<void> {
    await this.http.request<unknown>({
      path: `/api/v1/vehicles/${id}`,
      method: 'DELETE',
    })
  }
}
