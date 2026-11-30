import { describe, expect, it } from 'vitest'
import { formatReceiptTime } from '../date.js'

describe('formatReceiptTime', () => {
  it('formats a timestamp in Eastern time during daylight saving', () => {
    // 2026-09-29T17:21:33Z is 1:21:33 PM EDT
    expect(formatReceiptTime(Date.UTC(2026, 8, 29, 17, 21, 33))).toBe(
      'September 29, 2026, at 1:21:33 PM ET',
    )
  })

  it('formats a timestamp in Eastern time during standard time', () => {
    // 2026-01-15T03:04:05Z is 10:04:05 PM EST on the previous day
    expect(formatReceiptTime(Date.UTC(2026, 0, 15, 3, 4, 5))).toBe(
      'January 14, 2026, at 10:04:05 PM ET',
    )
  })
})
