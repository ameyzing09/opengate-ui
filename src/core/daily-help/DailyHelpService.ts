import {
  attendanceRecordSchema,
  dailyHelpStaffSchema,
  type AttendanceRecord,
  type DailyHelpStaff,
} from '@src/core/api/dailyHelpSchemas'
import { wrappedListSchema } from '@src/core/http/wrappedListSchema'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'

const dailyHelpStaffListResponseSchema = wrappedListSchema(dailyHelpStaffSchema)
const attendanceListResponseSchema = wrappedListSchema(attendanceRecordSchema)
import type { components } from '@src/generated/api-types'

type CreateDailyHelpDto = components['schemas']['CreateDailyHelpDto']
type CheckInOutDto = components['schemas']['CheckInOutDto']
type LinkFlatDto = components['schemas']['LinkFlatDto']

export class DailyHelpService {
  constructor(private readonly http: IHttpClient) {}

  async list(): Promise<DailyHelpStaff[]> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/daily-help',
      method: 'GET',
    })
    return dailyHelpStaffListResponseSchema.parse(data).data
  }

  async create(dto: CreateDailyHelpDto): Promise<DailyHelpStaff> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/daily-help',
      method: 'POST',
      body: dto,
    })
    return dailyHelpStaffSchema.parse(data)
  }

  async checkInOut(dto: CheckInOutDto): Promise<AttendanceRecord> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/daily-help/check-in-out',
      method: 'POST',
      body: dto,
    })
    return attendanceRecordSchema.parse(data)
  }

  async myFlatLogs(): Promise<AttendanceRecord[]> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/daily-help/my-flat/logs',
      method: 'GET',
    })
    return attendanceListResponseSchema.parse(data).data
  }

  async linkFlat(staffId: string, flatId: string): Promise<void> {
    const body: LinkFlatDto = { flatId }
    await this.http.request<unknown>({
      path: `/api/v1/daily-help/${staffId}/flats`,
      method: 'POST',
      body,
    })
  }

  async unlinkFlat(staffId: string, flatId: string): Promise<void> {
    await this.http.request<unknown>({
      path: `/api/v1/daily-help/${staffId}/flats/${flatId}`,
      method: 'DELETE',
    })
  }
}
