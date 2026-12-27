import {
  amenityBookingSchema,
  amenitySchema,
  type Amenity,
  type AmenityBooking,
} from '@src/core/api/amenitySchemas'
import { wrappedListSchema } from '@src/core/http/wrappedListSchema'
import type { IHttpClient } from '@src/core/interfaces/IHttpClient'
import type { components } from '@src/generated/api-types'

const amenityListSchema = wrappedListSchema(amenitySchema)
const bookingListSchema = wrappedListSchema(amenityBookingSchema)

type CreateAmenityDto = components['schemas']['CreateAmenityDto']
type UpdateAmenityDto = components['schemas']['UpdateAmenityDto']
type CreateAmenityBookingDto = components['schemas']['CreateAmenityBookingDto']
type CancelAmenityBookingDto = components['schemas']['CancelAmenityBookingDto']

export class AmenityService {
  constructor(private readonly http: IHttpClient) {}

  async list(includeInactive = false): Promise<Amenity[]> {
    const qs = includeInactive ? '?includeInactive=true' : ''
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/amenities${qs}`,
      method: 'GET',
    })
    return amenityListSchema.parse(data).data
  }

  async create(dto: CreateAmenityDto): Promise<Amenity> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/amenities',
      method: 'POST',
      body: dto,
    })
    return amenitySchema.parse(data)
  }

  async update(id: string, dto: UpdateAmenityDto): Promise<Amenity> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/amenities/${id}`,
      method: 'PATCH',
      body: dto,
    })
    return amenitySchema.parse(data)
  }

  async dayBookings(
    amenityId: string,
    date: string,
  ): Promise<AmenityBooking[]> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/amenities/${amenityId}/bookings?date=${encodeURIComponent(date)}`,
      method: 'GET',
    })
    return bookingListSchema.parse(data).data
  }

  async myFlatBookings(): Promise<AmenityBooking[]> {
    const { data } = await this.http.request<unknown>({
      path: '/api/v1/amenities/bookings/my-flat',
      method: 'GET',
    })
    return bookingListSchema.parse(data).data
  }

  async book(
    amenityId: string,
    dto: CreateAmenityBookingDto,
  ): Promise<AmenityBooking> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/amenities/${amenityId}/bookings`,
      method: 'POST',
      body: dto,
    })
    return amenityBookingSchema.parse(data)
  }

  async cancelBooking(
    bookingId: string,
    dto?: CancelAmenityBookingDto,
  ): Promise<AmenityBooking> {
    const { data } = await this.http.request<unknown>({
      path: `/api/v1/amenities/bookings/${bookingId}/cancel`,
      method: 'PATCH',
      body: dto ?? {},
    })
    return amenityBookingSchema.parse(data)
  }
}
