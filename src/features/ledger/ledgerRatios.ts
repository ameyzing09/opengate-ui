/** Percentage (0–100) of `part` within `whole`; 0 when there is no whole. */
export function sharePercent(part: number, whole: number): number {
  if (whole <= 0 || part <= 0) return 0
  return Math.min(100, (part / whole) * 100)
}

export type FinanceSummary = {
  collected: number
  expenses: number
  net: number
}

/**
 * All three gauges share one scale: the larger of collections and spending.
 * Net uses its magnitude; the caller marks a deficit with a danger tone.
 */
export function financeShares({ collected, expenses, net }: FinanceSummary) {
  const scale = Math.max(collected, expenses)
  return {
    collected: sharePercent(collected, scale),
    expenses: sharePercent(expenses, scale),
    net: sharePercent(Math.abs(net), scale),
  }
}

export function duesPercent(paid: number, billed: number, due: number) {
  return due <= 0 ? 100 : sharePercent(paid, billed)
}
