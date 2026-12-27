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

/** Parses a whole-rupee UI string into integer paise without floats. */
export function parseRupeeInputToPaise(input: string): number | null {
  const trimmed = input.replace(/,/g, '').trim()
  if (!/^\d+$/.test(trimmed)) return null
  const rupees = Number(trimmed)
  if (!Number.isSafeInteger(rupees) || rupees < 1) return null
  return rupees * 100
}
