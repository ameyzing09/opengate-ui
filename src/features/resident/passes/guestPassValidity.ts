export type ValidityPreset = '2h' | '6h' | '24h' | 'CUSTOM'

export function presetHours(preset: Exclude<ValidityPreset, 'CUSTOM'>): number {
  if (preset === '2h') return 2
  if (preset === '6h') return 6
  return 24
}

export function buildPassWindow(
  preset: Exclude<ValidityPreset, 'CUSTOM'>,
  now = new Date(),
): { validFrom: string; validUntil: string } {
  const validFrom = now.toISOString()
  const end = new Date(now.getTime() + presetHours(preset) * 60 * 60 * 1000)
  return { validFrom, validUntil: end.toISOString() }
}
