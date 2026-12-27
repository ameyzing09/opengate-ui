import {
  defaulterSchema,
  generateBillsResultSchema,
  ledgerSummarySchema,
  maintenanceBillSchema,
  myFlatLedgerSchema,
  nocSchema,
  societyExpenseSchema,
  type DefaulterRow,
  type LedgerSummary,
  type MaintenanceBill,
  type MyFlatLedger,
  type NocCertificate,
  type SocietyExpense,
  type SocietyExpenseCategory,
  type MaintenanceBillStatus,
  type ExpensePaymentMode,
} from '@src/core/api/ledgerSchemas'
import { PhotoCompressionService } from '@src/core/gate/PhotoCompressionService'
import { wrappedListSchema } from '@src/core/http/wrappedListSchema'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import type { components } from '@src/generated/api-types'

const billListSchema = wrappedListSchema(maintenanceBillSchema)
const expenseListSchema = wrappedListSchema(societyExpenseSchema)
const nocListSchema = wrappedListSchema(nocSchema)
const defaulterListSchema = wrappedListSchema(defaulterSchema)

type GenerateBillsDto = components['schemas']['GenerateBillsDto']
type RecordPaymentDto = components['schemas']['RecordPaymentDto']
type IssueNocDto = components['schemas']['IssueNocDto']

export type BillListQuery = {
  billingPeriod?: string
  status?: MaintenanceBillStatus
  flatId?: string
}

export type ExpenseListQuery = {
  category?: SocietyExpenseCategory
  month?: string
}

export type ReceiptBlobHandle = { url: string; revoke: () => void }

export class LedgerService {
  private readonly compressor = new PhotoCompressionService()
  private readonly receiptUrls = new Map<string, string>()

  constructor(private readonly http: IHttpClient) {}

  async getMyFlatLedger(): Promise<MyFlatLedger> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/ledger/my-flat',
      method: 'GET',
    })
    return myFlatLedgerSchema.parse(data)
  }

  async listBills(query?: BillListQuery): Promise<MaintenanceBill[]> {
    const params = new URLSearchParams()
    if (query?.billingPeriod) params.set('billingPeriod', query.billingPeriod)
    if (query?.status) params.set('status', query.status)
    if (query?.flatId) params.set('flatId', query.flatId)
    const qs = params.toString()
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/ledger/bills${qs ? `?${qs}` : ''}`,
      method: 'GET',
    })
    return billListSchema.parse(data).data
  }

  async generateBills(dto: GenerateBillsDto) {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/ledger/bills/generate',
      method: 'POST',
      body: dto,
    })
    return generateBillsResultSchema.parse(data)
  }

  async recordPayment(
    id: string,
    dto: RecordPaymentDto,
  ): Promise<MaintenanceBill> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/ledger/bills/${id}/payment`,
      method: 'PATCH',
      body: dto,
    })
    return maintenanceBillSchema.parse(data)
  }

  async listDefaulters(): Promise<DefaulterRow[]> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/ledger/defaulters',
      method: 'GET',
    })
    return defaulterListSchema.parse(data).data
  }

  async issueNoc(flatId: string, dto: IssueNocDto): Promise<NocCertificate> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/ledger/flats/${flatId}/noc`,
      method: 'POST',
      body: dto,
    })
    return nocSchema.parse(data)
  }

  async listNocs(): Promise<NocCertificate[]> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/ledger/nocs',
      method: 'GET',
    })
    return nocListSchema.parse(data).data
  }

  async getSummary(month?: string): Promise<LedgerSummary> {
    const qs = month ? `?month=${encodeURIComponent(month)}` : ''
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/ledger/summary${qs}`,
      method: 'GET',
    })
    return ledgerSummarySchema.parse(data)
  }

  async listExpenses(query?: ExpenseListQuery): Promise<SocietyExpense[]> {
    const params = new URLSearchParams()
    if (query?.category) params.set('category', query.category)
    if (query?.month) params.set('month', query.month)
    const qs = params.toString()
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/ledger/expenses${qs ? `?${qs}` : ''}`,
      method: 'GET',
    })
    return expenseListSchema.parse(data).data
  }

  async createExpense(
    fields: {
      title: string
      category: SocietyExpenseCategory
      vendorName: string
      amountPaise: number
      expenseDate: string
      paymentMode: ExpensePaymentMode
      referenceNumber?: string
    },
    receiptFile?: File,
  ): Promise<SocietyExpense> {
    if (receiptFile) {
      return this.createExpenseMultipart(fields, receiptFile)
    }
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/ledger/expenses',
      method: 'POST',
      body: fields,
    })
    return societyExpenseSchema.parse(data)
  }

  private async createExpenseMultipart(
    fields: Record<string, string | number>,
    file: File,
  ): Promise<SocietyExpense> {
    const blob =
      file.type === 'application/pdf'
        ? file
        : await this.compressor.compressToJpeg(file)
    const formData = new FormData()
    const fileName = file.type === 'application/pdf' ? file.name : 'receipt.jpg'
    formData.append('file', blob, fileName)
    for (const [key, value] of Object.entries(fields)) {
      formData.append(key, String(value))
    }
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/ledger/expenses',
      method: 'POST',
      formData,
    })
    return societyExpenseSchema.parse(data)
  }

  async fetchReceiptBlob(id: string): Promise<ReceiptBlobHandle> {
    const cached = this.receiptUrls.get(id)
    if (cached) {
      return { url: cached, revoke: () => this.revokeReceipt(id) }
    }
    const { data: blob } = await this.http.request<Blob>({
      path: `/api/v1/ledger/expenses/${id}/receipt`,
      method: 'GET',
      responseType: 'blob',
    })
    const url = URL.createObjectURL(blob)
    this.receiptUrls.set(id, url)
    return { url, revoke: () => this.revokeReceipt(id) }
  }

  revokeReceipt(id: string): void {
    const url = this.receiptUrls.get(id)
    if (url) {
      URL.revokeObjectURL(url)
      this.receiptUrls.delete(id)
    }
  }
}
