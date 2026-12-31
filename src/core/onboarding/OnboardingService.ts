import {
  bootstrapResultSchema,
  bootstrapSocietySchema,
  bulkApproveResultSchema,
  bulkApproveSchema,
  createGuardResultSchema,
  createGuardSchema,
  dailyHelpCommitResultSchema,
  guardProvisionQrSchema,
  importPreviewSchema,
  readinessSchema,
  registrationRequestSchema,
  residentsCommitResultSchema,
  reviewRequestSchema,
  societyInfoSchema,
  structureCommitResultSchema,
  structurePlanSchema,
  structurePreviewSchema,
  vehiclesCommitResultSchema,
  type BootstrapSocietyPayload,
  type CreateGuardPayload,
  type ImportPreview,
  type Readiness,
  type RegistrationRequest,
  type RegistrationRequestStatus,
  type ReviewRequestPayload,
  type SocietyInfo,
  type StructurePlanPayload,
  type StructurePreview,
} from '@src/core/api/onboardingSchemas'
import { wrappedListSchema } from '@src/core/http/wrappedListSchema'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'

const requestListSchema = wrappedListSchema(registrationRequestSchema)

async function csvFormData(file: File): Promise<FormData> {
  const fd = new FormData()
  fd.append('file', file, file.name)
  return fd
}

export class OnboardingService {
  constructor(private readonly http: IHttpClient) {}

  async getSocietyInfo(): Promise<SocietyInfo> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/public/society-info',
      method: 'GET',
    })
    return societyInfoSchema.parse(data)
  }

  async bootstrap(payload: BootstrapSocietyPayload) {
    const body = bootstrapSocietySchema.parse(payload)
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/onboarding/bootstrap',
      method: 'POST',
      body,
    })
    return bootstrapResultSchema.parse(data)
  }

  async getReadiness(): Promise<Readiness> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/onboarding/readiness',
      method: 'GET',
    })
    return readinessSchema.parse(data)
  }

  async previewStructure(
    payload: StructurePlanPayload,
  ): Promise<StructurePreview> {
    const body = structurePlanSchema.parse(payload)
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/onboarding/structure/preview',
      method: 'POST',
      body,
    })
    return structurePreviewSchema.parse(data)
  }

  async commitStructure(payload: StructurePlanPayload) {
    const body = structurePlanSchema.parse(payload)
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/onboarding/structure/commit',
      method: 'POST',
      body,
    })
    return structureCommitResultSchema.parse(data)
  }

  async previewResidentsImport(file: File): Promise<ImportPreview> {
    return this.importPreview(
      '/api/v1/onboarding/import/residents/preview',
      file,
    )
  }

  async commitResidentsImport(file: File) {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/onboarding/import/residents/commit',
      method: 'POST',
      formData: await csvFormData(file),
    })
    return residentsCommitResultSchema.parse(data)
  }

  async previewDailyHelpImport(file: File): Promise<ImportPreview> {
    return this.importPreview(
      '/api/v1/onboarding/import/daily-help/preview',
      file,
    )
  }

  async commitDailyHelpImport(file: File) {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/onboarding/import/daily-help/commit',
      method: 'POST',
      formData: await csvFormData(file),
    })
    return dailyHelpCommitResultSchema.parse(data)
  }

  async previewVehiclesImport(file: File): Promise<ImportPreview> {
    return this.importPreview(
      '/api/v1/onboarding/import/vehicles/preview',
      file,
    )
  }

  async commitVehiclesImport(file: File) {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/onboarding/import/vehicles/commit',
      method: 'POST',
      formData: await csvFormData(file),
    })
    return vehiclesCommitResultSchema.parse(data)
  }

  async listRequests(
    status?: RegistrationRequestStatus,
  ): Promise<RegistrationRequest[]> {
    const qs =
      status !== undefined ? `?status=${encodeURIComponent(status)}` : ''
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/onboarding/requests${qs}`,
      method: 'GET',
    })
    return requestListSchema.parse(data).data
  }

  async reviewRequest(id: string, payload: ReviewRequestPayload) {
    const body = reviewRequestSchema.parse(payload)
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/onboarding/requests/${id}/review`,
      method: 'PATCH',
      body,
    })
    return registrationRequestSchema.parse(data)
  }

  async bulkApproveRequests(ids: string[]) {
    const body = bulkApproveSchema.parse({ requestIds: ids })
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/onboarding/requests/bulk-approve',
      method: 'POST',
      body,
    })
    return bulkApproveResultSchema.parse(data)
  }

  async createGuard(payload: CreateGuardPayload) {
    const body = createGuardSchema.parse(payload)
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/onboarding/guards',
      method: 'POST',
      body,
    })
    return createGuardResultSchema.parse(data)
  }

  async issueGuardProvisionQr(guardId: string) {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/onboarding/guards/${guardId}/provision-qr`,
      method: 'POST',
    })
    return guardProvisionQrSchema.parse(data)
  }

  private async importPreview(
    path: string,
    file: File,
  ): Promise<ImportPreview> {
    const { data } = await this.http.request<unknown>({
      path,
      method: 'POST',
      formData: await csvFormData(file),
    })
    return importPreviewSchema.parse(data)
  }
}
