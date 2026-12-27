import { describe, expect, it } from 'vitest'
import {
  formatInrFromPaise,
  parseRupeeInputToPaise,
} from '@src/core/ledger/formatInrFromPaise'

describe('formatInrFromPaise', () => {
  it('formats whole rupees with grouping', () => {
    expect(formatInrFromPaise(350_000)).toBe('₹3,500')
  })

  it('formats fractional rupees', () => {
    expect(formatInrFromPaise(350_050)).toBe('₹3,500.50')
  })
})

describe('parseRupeeInputToPaise', () => {
  it('parses comma-separated rupees to paise', () => {
    expect(parseRupeeInputToPaise('3,500')).toBe(350_000)
  })

  it('rejects invalid input', () => {
    expect(parseRupeeInputToPaise('12.5')).toBeNull()
  })
})
