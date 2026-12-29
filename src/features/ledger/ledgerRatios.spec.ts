import { describe, expect, it } from 'vitest'
import { duesPercent, financeShares } from '@src/features/ledger/ledgerRatios'

describe('ledger ratios', () => {
  it('scales gauges to collections in a surplus', () => {
    expect(financeShares({ collected: 400, expenses: 100, net: 300 })).toEqual({
      collected: 100,
      expenses: 25,
      net: 75,
    })
  })

  it('scales gauges to spending and shows the net shortfall in a deficit', () => {
    expect(financeShares({ collected: 100, expenses: 400, net: -300 })).toEqual(
      { collected: 25, expenses: 100, net: 75 },
    )
  })

  it('keeps empty ledgers at zero', () => {
    expect(financeShares({ collected: 0, expenses: 0, net: 0 })).toEqual({
      collected: 0,
      expenses: 0,
      net: 0,
    })
  })

  it('reports dues progress', () => {
    expect(duesPercent(0, 0, 0)).toBe(100)
    expect(duesPercent(250, 1000, 750)).toBe(25)
  })
})
