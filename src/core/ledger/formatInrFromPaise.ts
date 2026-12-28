const MAX_PAISE = 2_147_483_647

/** Formats integer paise as INR with Indian grouping (e.g. ₹3,500). */
export function formatInrFromPaise(paise: number): string {
  const sign = paise < 0 ? '-' : ''
  const abs = Math.abs(Math.trunc(paise))
  const rupees = Math.floor(abs / 100)
  const remainder = abs % 100
  const grouped = rupees.toLocaleString('en-IN')
  if (remainder === 0) return `${sign}₹${grouped}`
  const frac = remainder.toString().padStart(2, '0')
  return `${sign}₹${grouped}.${frac}`
}

/** Parses a rupee UI string into integer paise without float math. */
export function parseRupeeInputToPaise(input: string): number | null {
  const trimmed = input.replace(/,/g, '').trim()
  const dot = trimmed.indexOf('.')
  const intPart = dot === -1 ? trimmed : trimmed.slice(0, dot)
  const fracPart = dot === -1 ? '' : trimmed.slice(dot + 1)
  if (!/^\d*$/.test(intPart) || !/^\d*$/.test(fracPart)) return null
  if (fracPart.length > 2) return null
  if (!intPart && !fracPart) return null
  const intRupees = BigInt(intPart || '0')
  const fracPaise = BigInt(fracPart.padEnd(2, '0') || '0')
  const total = intRupees * 100n + fracPaise
  if (total < 1n || total > BigInt(MAX_PAISE)) return null
  return Number(total)
}
