export type SessionTokens = {
  accessToken: string
  refreshToken: string
  expiresAt: number
}

export interface IAuthSessionStore {
  getTokens(): Promise<SessionTokens | null>
  setTokens(tokens: SessionTokens): Promise<void>
  clear(): Promise<void>
}
