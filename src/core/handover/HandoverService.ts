import {
  committeeHandoverSchema,
  governanceDocumentSchema,
  type CommitteeHandover,
  type GovernanceDocCategory,
  type GovernanceDocVisibility,
  type GovernanceDocument,
} from '@src/core/api/handoverSchemas'
import { PhotoCompressionService } from '@src/core/gate/PhotoCompressionService'
import { wrappedListSchema } from '@src/core/http/wrappedListSchema'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import type { components } from '@src/generated/api-types'

const docListSchema = wrappedListSchema(governanceDocumentSchema)
const transferListSchema = wrappedListSchema(committeeHandoverSchema)

type CreateCommitteeHandoverDto =
  components['schemas']['CreateCommitteeHandoverDto']

export type HandoverDocQuery = {
  category?: GovernanceDocCategory
  visibility?: GovernanceDocVisibility
}

export type UploadHandoverDocInput = {
  file: File
  title: string
  category: GovernanceDocCategory
  visibility: GovernanceDocVisibility
  notes?: string
  documentDate?: string
}

export type DocumentBlobHandle = { url: string; revoke: () => void }

export class HandoverService {
  private readonly compressor = new PhotoCompressionService()
  private readonly blobUrls = new Map<string, string>()

  constructor(private readonly http: IHttpClient) {}

  async listDocuments(query?: HandoverDocQuery): Promise<GovernanceDocument[]> {
    const params = new URLSearchParams()
    if (query?.category) params.set('category', query.category)
    if (query?.visibility) params.set('visibility', query.visibility)
    const qs = params.toString()
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/handover/documents${qs ? `?${qs}` : ''}`,
      method: 'GET',
    })
    return docListSchema.parse(data).data
  }

  async uploadDocument(
    input: UploadHandoverDocInput,
  ): Promise<GovernanceDocument> {
    const blob =
      input.file.type === 'application/pdf'
        ? input.file
        : await this.compressor.compressToJpeg(input.file)
    const formData = new FormData()
    const name =
      input.file.type === 'application/pdf' ? input.file.name : 'doc.jpg'
    formData.append('file', blob, name)
    formData.append('title', input.title)
    formData.append('category', input.category)
    formData.append('visibility', input.visibility)
    if (input.notes) formData.append('notes', input.notes)
    if (input.documentDate) formData.append('documentDate', input.documentDate)
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/handover/documents',
      method: 'POST',
      formData,
    })
    return governanceDocumentSchema.parse(data)
  }

  async fetchDocumentBlob(id: string): Promise<DocumentBlobHandle> {
    const cached = this.blobUrls.get(id)
    if (cached) {
      return { url: cached, revoke: () => this.revokeBlob(id) }
    }
    const { data: blob } = await this.http.request<Blob>({
      path: `/api/v1/handover/documents/${id}/file`,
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

  async archive(id: string): Promise<GovernanceDocument> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/handover/documents/${id}/archive`,
      method: 'PATCH',
    })
    return governanceDocumentSchema.parse(data)
  }

  async listTransfers(): Promise<CommitteeHandover[]> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/handover/transfers',
      method: 'GET',
    })
    return transferListSchema.parse(data).data
  }

  async createTransfer(
    dto: CreateCommitteeHandoverDto,
  ): Promise<CommitteeHandover> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/handover/transfers',
      method: 'POST',
      body: dto,
    })
    return committeeHandoverSchema.parse(data)
  }
}
