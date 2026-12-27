import { describe, expect, it } from 'vitest'
import { transactionLabel } from './format'

describe('Nama tampilan transaksi', () => {
  it('menampilkan tanggal draft tanpa mengekspos ID internal', () => {
    const draft = { id: 'REQUEST-10b9a99c-1ace-4f5a-a1f5-3b84733065c9', draft: true, date: '2026-12-26T04:03:00.000Z' }
    const before = structuredClone(draft)
    expect(transactionLabel(draft)).toMatch(/^Draft/)
    expect(transactionLabel(draft)).toContain('2026')
    expect(transactionLabel(draft)).not.toContain('REQUEST')
    expect(draft).toEqual(before)
  })
  it('mempertahankan nomor nota final persis seperti tersimpan', () => {
    expect(transactionLabel({ id: 'NC-00000001', date: '2026-12-26', draft: false })).toBe('NC-00000001')
  })
})
