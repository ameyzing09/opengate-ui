import {
  amcAlertSchema,
  vendorAmcContractSchema,
  vendorSchema,
  vendorServiceLogSchema,
  type AmcAlert,
  type Vendor,
  type VendorAmcContract,
  type VendorServiceCategory,
  type VendorServiceLog,
} from '@src/core/api/vendorSchemas'
import { wrappedListSchema } from '@src/core/http/wrappedListSchema'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import type { components } from '@src/generated/api-types'

const vendorListSchema = wrappedListSchema(vendorSchema)
const contractListSchema = wrappedListSchema(vendorAmcContractSchema)
const logListSchema = wrappedListSchema(vendorServiceLogSchema)
const alertListSchema = wrappedListSchema(amcAlertSchema)

type CreateVendorDto = components['schemas']['CreateVendorDto']
type UpdateVendorDto = components['schemas']['UpdateVendorDto']
type CreateAmcContractDto = components['schemas']['CreateAmcContractDto']
type CreateServiceLogDto = components['schemas']['CreateServiceLogDto']

export type VendorListQuery = {
  serviceCategory?: VendorServiceCategory
  q?: string
}

export class VendorService {
  constructor(private readonly http: IHttpClient) {}

  async list(query?: VendorListQuery): Promise<Vendor[]> {
    const params = new URLSearchParams()
    if (query?.serviceCategory)
      params.set('serviceCategory', query.serviceCategory)
    if (query?.q) params.set('q', query.q)
    const qs = params.toString()
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/vendors${qs ? `?${qs}` : ''}`,
      method: 'GET',
    })
    return vendorListSchema.parse(data).data
  }

  async create(dto: CreateVendorDto): Promise<Vendor> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/vendors',
      method: 'POST',
      body: dto,
    })
    return vendorSchema.parse(data)
  }

  async update(id: string, dto: UpdateVendorDto): Promise<Vendor> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/vendors/${id}`,
      method: 'PATCH',
      body: dto,
    })
    return vendorSchema.parse(data)
  }

  async listExpiringAmc(withinDays = 30): Promise<AmcAlert[]> {
    const qs = new URLSearchParams({ withinDays: String(withinDays) })
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/vendors/amc/expiring?${qs}`,
      method: 'GET',
    })
    return alertListSchema.parse(data).data
  }

  async listContracts(vendorId: string): Promise<VendorAmcContract[]> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/vendors/${vendorId}/contracts`,
      method: 'GET',
    })
    return contractListSchema.parse(data).data
  }

  async createContract(
    vendorId: string,
    dto: CreateAmcContractDto,
  ): Promise<VendorAmcContract> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/vendors/${vendorId}/contracts`,
      method: 'POST',
      body: dto,
    })
    return vendorAmcContractSchema.parse(data)
  }

  async listServiceLogs(vendorId: string): Promise<VendorServiceLog[]> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/vendors/${vendorId}/service-logs`,
      method: 'GET',
    })
    return logListSchema.parse(data).data
  }

  async createServiceLog(
    vendorId: string,
    dto: CreateServiceLogDto,
  ): Promise<VendorServiceLog> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/vendors/${vendorId}/service-logs`,
      method: 'POST',
      body: dto,
    })
    return vendorServiceLogSchema.parse(data)
  }
}
