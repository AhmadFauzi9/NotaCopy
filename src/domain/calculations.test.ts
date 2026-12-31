import { describe, expect, it } from 'vitest'
import { createDemo } from '../repositories/mock/data'
import { debt, inPeriod, paid, paymentStatus, summarize, total } from './calculations'
const now = new Date(2026, 11, 24, 12)
describe('Ringkasan nota dan pembayaran', () => {
  it('memisahkan nilai nota, penerimaan pembayaran, dan piutang', () => {
    const result = summarize(createDemo(now), 'today', now)
    expect(result.count).toBe(6)
    expect(result.value).toBe(345000)
    expect(result.receipts).toBe(130000)
    expect(result.debt).toBe(235000)
    expect(result.active).toBe(3)
    expect(result.uncollected).toBe(2)
  })
  it('menghitung diskon, DP dan status pembayaran', () => {
    const t = createDemo(now)[0]!
    expect(total(t)).toBe(70000)
    expect(paid(t)).toBe(30000)
    expect(debt(t)).toBe(40000)
    expect(paymentStatus(t)).toBe('Bayar sebagian')
    expect(paymentStatus(createDemo(now)[1]!)).toBe('Belum bayar')
    expect(paymentStatus(createDemo(now)[2]!)).toBe('Lunas')
  })
  it('mengabaikan transaksi dan pembayaran dibatalkan', () => {
    expect(summarize(createDemo(now), 'all', now).count).toBe(8)
    const t = createDemo(now)[0]!
    t.payments[0]!.cancelled = true
    expect(paid(t)).toBe(0)
    expect(debt(t)).toBe(70000)
  })
  it('membatasi hari dan memakai Senin sebagai awal minggu', () => {
    expect(inPeriod(new Date(2026, 11, 21).toISOString(), 'week', now)).toBe(true)
    expect(inPeriod(new Date(2026, 11, 20).toISOString(), 'week', now)).toBe(false)
    expect(inPeriod(new Date(2026, 11, 25).toISOString(), 'today', now)).toBe(false)
    expect(inPeriod(new Date(2026, 10, 30).toISOString(), 'month', now)).toBe(false)
  })
  it('menyediakan empty state tanpa angka tidak valid', () => {
    const s = summarize([], 'today', now)
    expect([s.count, s.value, s.receipts, s.debt, s.active, s.uncollected]).toEqual([0, 0, 0, 0, 0, 0])
  })
})
