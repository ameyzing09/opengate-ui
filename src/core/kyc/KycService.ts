import {
  kycDocumentSchema,
  leaseAlertSchema,
  tenantLeaseSchema,
  type KycDocument,
  type KycDocType,
  type KycVerificationStatus,
  type LeaseAlert,
  type TenantLease,
} from '@src/core/api/kycSchemas'
import { PhotoCompressionService } from '@src/core/gate/PhotoCompressionService'
import { wrappedListSchema } from '@src/core/http/wrappedListSchema'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import type { components } from '@src/generated/api-types'

const leaseListSchema = wrappedListSchema(tenantLeaseSchema)
const alertListSchema = wrappedListSchema(leaseAlertSchema)
const documentListSchema = wrappedListSchema(kycDocumentSchema)

type CreateTenantLeaseDto = components['schemas']['CreateTenantLeaseDto']
type ReviewLeaseDto = components['schemas']['ReviewLeaseDto']
type ReviewKycDocumentDto = components['schemas']['ReviewKycDocumentDto']

export const KYC_MAX_BYTES = 5 * 1024 * 1024

export type KycListQuery = {
  flatId?: string
  status?: KycVerificationStatus
}

export type DocumentBlobHandle = { url: string; revoke: () => void }

export class KycService {
  private readonly compressor = new PhotoCompressionService()
  private readonly blobUrls = new Map<string, string>()

  constructor(private readonly http: IHttpClient) {}

  async listLeases(query?: KycListQuery): Promise<TenantLease[]> {
    const params = new URLSearchParams()
    if (query?.flatId) params.set('flatId', query.flatId)
    if (query?.status) params.set('status', query.status)
    const qs = params.toString()
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/kyc/leases${qs ? `?${qs}` : ''}`,
      method: 'GET',
    })
    return leaseListSchema.parse(data).data
  }

  async createLease(dto: CreateTenantLeaseDto): Promise<TenantLease> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/kyc/leases',
      method: 'POST',
      body: dto,
    })
    return tenantLeaseSchema.parse(data)
  }

  async reviewLease(id: string, dto: ReviewLeaseDto): Promise<TenantLease> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/kyc/leases/${id}/review`,
      method: 'PATCH',
      body: dto,
    })
    return tenantLeaseSchema.parse(data)
  }

  async listExpiring(withinDays = 30): Promise<LeaseAlert[]> {
    const qs = new URLSearchParams({ withinDays: String(withinDays) })
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/kyc/leases/expiring?${qs}`,
      method: 'GET',
    })
    return alertListSchema.parse(data).data
  }

  async listDocuments(query?: KycListQuery): Promise<KycDocument[]> {
    const params = new URLSearchParams()
    if (query?.flatId) params.set('flatId', query.flatId)
    if (query?.status) params.set('status', query.status)
    const qs = params.toString()
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/kyc/documents${qs ? `?${qs}` : ''}`,
      method: 'GET',
    })
    return documentListSchema.parse(data).data
  }

  async uploadDocument(input: {
    file: File
    docType: KycDocType
    flatId?: string
    tenantLeaseId?: string
  }): Promise<KycDocument> {
    if (input.file.size > KYC_MAX_BYTES) {
      throw new Error('KYC_FILE_TOO_LARGE')
    }
    const blob =
      input.file.type === 'application/pdf'
        ? input.file
        : await this.compressor.compressToJpeg(input.file)
    const formData = new FormData()
    const name =
      input.file.type === 'application/pdf' ? input.file.name : 'kyc.jpg'
    formData.append('file', blob, name)
    formData.append('docType', input.docType)
    if (input.flatId) formData.append('flatId', input.flatId)
    if (input.tenantLeaseId) {
      formData.append('tenantLeaseId', input.tenantLeaseId)
    }
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/kyc/documents',
      method: 'POST',
      formData,
    })
    return kycDocumentSchema.parse(data)
  }

  async reviewDocument(
    id: string,
    dto: ReviewKycDocumentDto,
  ): Promise<KycDocument> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/kyc/documents/${id}/review`,
      method: 'PATCH',
      body: dto,
    })
    return kycDocumentSchema.parse(data)
  }

  async fetchDocumentBlob(id: string): Promise<DocumentBlobHandle> {
    const cached = this.blobUrls.get(id)
    if (cached) {
      return { url: cached, revoke: () => this.revokeBlob(id) }
    }
    const { data: blob } = await this.http.request<Blob>({
      path: `/api/v1/kyc/documents/${id}/file`,
      method: 'GET',
      responseType: 'blob',
    })
    const url = URL.createObjectURL(blob)
    this.blobUrls.set(id, url)
    return { url, revoke: () => this.revokeBlob(id) }
  }

  revokeBlob(id: string): void {
    const url = this.blobUrls.get(id)
    if (url) {
      URL.revokeObjectURL(url)
      this.blobUrls.delete(id)
    }
  }
}
