import {
  loginResponseSchema,
  meResponseSchema,
  type MeResponse,
} from '@src/core/api/authSchemas'
import { ApiError, type ApiClient } from '@src/core/http/ApiClient'
import type {
  IAuthSessionStore,
  SessionTokens,
} from '@src/core/interfaces/IAuthSessionStore'
import type { components } from '@src/generated/api-types'

export type LoginDto = components['schemas']['LoginDto']

const TOKEN_KEY = 'opengate.session'
const PROFILE_KEY = 'opengate.profile'

export class AuthSessionService implements IAuthSessionStore {
  private profile: MeResponse | null = null

  constructor(private readonly api: ApiClient) {
    this.profile = this.readProfile()
  }

  async login(dto: LoginDto): Promise<MeResponse> {
    const { data } = await this.api.request<unknown>({
      path: '/api/v1/auth/login',
      method: 'POST',
      body: dto,
    })
    const parsed = loginResponseSchema.parse(data)
    const expiresAt = Date.now() + parsed.expiresIn * 1000
    await this.setTokens({
      accessToken: parsed.accessToken,
      refreshToken: '',
      expiresAt,
    })
    return this.loadProfile()
  }

  async logout(): Promise<void> {
    try {
      await this.api.request({ path: '/api/v1/auth/logout', method: 'POST' })
    } finally {
      await this.clear()
    }
  }

  async refreshAccessToken(): Promise<string | null> {
    const { data } = await this.api.request<unknown>({
      path: '/api/v1/auth/refresh',
      method: 'POST',
    })
    const parsed = loginResponseSchema.parse(data)
    const expiresAt = Date.now() + parsed.expiresIn * 1000
    await this.setTokens({
      accessToken: parsed.accessToken,
      refreshToken: '',
      expiresAt,
    })
    return parsed.accessToken
  }

  async getTokens(): Promise<SessionTokens | null> {
    const raw = localStorage.getItem(TOKEN_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw) as SessionTokens
    } catch {
      return null
    }
  }

  async setTokens(tokens: SessionTokens): Promise<void> {
    localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens))
  }

  async clear(): Promise<void> {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(PROFILE_KEY)
    this.profile = null
  }

  getRole(): MeResponse['role'] | null {
    return this.profile?.role ?? null
  }

  getFlatId(): string | null {
    return this.profile?.flatId ?? null
  }

  getProfile(): MeResponse | null {
    return this.profile
  }

  async ensureProfile(): Promise<MeResponse | null> {
    if (this.profile) return this.profile
    const tokens = await this.getTokens()
    if (!tokens) return null
    try {
      return await this.loadProfile()
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await this.clear()
        return null
      }
      await this.clear()
      throw error
    }
  }

  private async loadProfile(): Promise<MeResponse> {
    const { data } = await this.api.request<unknown>({
      path: '/api/v1/auth/me',
      method: 'GET',
    })
    const profile = meResponseSchema.parse(data)
    this.profile = profile
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
    return profile
  }

  private readProfile(): MeResponse | null {
    const raw = localStorage.getItem(PROFILE_KEY)
    if (!raw) return null
    try {
      return meResponseSchema.parse(JSON.parse(raw))
    } catch {
      return null
    }
  }
}
