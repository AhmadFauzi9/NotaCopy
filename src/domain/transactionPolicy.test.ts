import { describe, expect, it } from 'vitest'
import type { Transaction } from './models'
import { appendPayment, assertTransactionUpdate, cancelPaymentRecord, canEditTransaction } from './transactionPolicy'
import { debt, paid, paymentStatus, summarize } from './calculations'
import { MockTransactionRepository } from '../repositories/mock/MockTransactionRepository'
import { moveToTrash, restoreFromTrash, assertCanPurge } from './transactionLifecycle'
import { financialReport, financialReportCsv } from './financialReport'
import { createReceiptDocument } from './receiptDocument'
import { demoSettings } from './defaultSettings'

const invoice = (): Transaction => ({ id: 'JC-00000001', customer: 'QA', date: '2026-12-29T08:00:00Z', items: [{ name: 'Snapshot A4', quantity: 1, price: 151200 }], discount: 0, status: 'Menunggu', payments: [] })
const request = (amount: number, id = 'pay-1') => ({ transactionId: 'JC-00000001', payment: { id, amount, date: '2026-12-29T09:00:00Z', method: 'Tunai' as const } })
describe('QA 0.1.4 satu pintu dan keamanan transaksi', () => {
  it('Sisa nota lunas Rp0 konsisten dengan receipt, ringkasan dan laporan', () => {
    const t = appendPayment(invoice(), request(151200))
    expect([paid(t), debt(t), paymentStatus(t)]).toEqual([151200, 0, 'Lunas'])
    expect(createReceiptDocument(t, demoSettings)).toMatchObject({ total: 151200, received: 151200, remaining: 0 })
    expect(summarize([t], 'all', new Date())).toMatchObject({ value: 151200, debt: 0, receipts: 151200 })
    expect(financialReport([t], () => true)).toMatchObject({ amount: 151200, debts: 0, settledRatio: 1 })
  })
  it.each([0, -1, 0.5, NaN, Infinity, 151201])('menolak nominal tidak sah %s', amount => expect(() => appendPayment(invoice(), request(amount))).toThrow())
  it('repository menerima sebagian lalu lunasi, retry idempotent dan tidak mengubah snapshot/status', () => {
    const repo = new MockTransactionRepository(); repo.save(invoice())
    repo.addPayment(request(110000)); repo.addPayment(request(110000))
    let t = repo.list().find(t => t.id === invoice().id)!
    expect(t.payments).toHaveLength(1); expect(debt(t)).toBe(41200)
    expect(() => repo.addPayment(request(42000, 'over'))).toThrow()
    repo.addPayment(request(41200, 'pay-2')); t = repo.list().find(t => t.id === invoice().id)!
    expect(t.payments).toHaveLength(2); expect(debt(t)).toBe(0); expect(t.items).toEqual(invoice().items); expect(t.status).toBe('Menunggu')
    expect(() => repo.save({ ...t, customer: 'Tidak boleh' })).toThrow('tidak dapat diedit')
  })
  it('generic save final tidak boleh mengubah riwayat pembayaran', () => {
    const old = invoice(), next = appendPayment(old, request(1000))
    expect(() => assertTransactionUpdate(old, next)).toThrow('harus menggunakan proses pembayaran, bukan Edit nota')
  })
  it.each([120000, 110000])('edit DP total %s sah dan total sama menjadi lunas', amount => {
    const t = appendPayment(invoice(), request(110000)), next = { ...t, items: [{ ...t.items[0]!, price: amount }] }
    expect(() => assertTransactionUpdate(t, next)).not.toThrow(); expect(paymentStatus(next)).toBe(amount === 110000 ? 'Lunas' : 'Bayar sebagian')
  })
  it('edit DP di bawah pembayaran ditolak pada repository', () => {
    const repo = new MockTransactionRepository(); repo.save(invoice()); repo.addPayment(request(110000))
    const t = repo.list().find(t => t.id === invoice().id)!
    expect(() => repo.save({ ...t, items: [{ ...t.items[0]!, price: 100000 }] })).toThrow('lebih kecil')
  })
  it('pembatalan wajib alasan, menjaga rekaman, mengembalikan hak edit dan menolak pembatalan berulang', () => {
    const t = appendPayment(invoice(), request(151200))
    expect(canEditTransaction(t)).toBe(false)
    for (const request of [{ transactionId: t.id, paymentId: 'pay-1', reason: '' }, { transactionId: t.id, paymentId: 'pay-1', reason: 'Alasan lainnya' }]) expect(() => cancelPaymentRecord(t, request)).toThrow('Alasan')
    const next = cancelPaymentRecord(t, { transactionId: t.id, paymentId: 'pay-1', reason: 'Alasan lainnya', note: 'Belum diterima' })
    expect(next.payments[0]).toMatchObject({ amount: 151200, cancelled: true, cancellationReason: 'Alasan lainnya', cancellationNote: 'Belum diterima' })
    expect(canEditTransaction(next)).toBe(true); expect(next.status).toBe(t.status); expect(debt(next)).toBe(151200)
    expect(() => cancelPaymentRecord(next, { transactionId: t.id, paymentId: 'pay-1', reason: 'Salah metode pembayaran' })).toThrow('sudah dibatalkan')
  })
  it('semua jalur pembatalan nota memerlukan alasan dan tidak boleh membawa pembayaran aktif', () => {
    const t = appendPayment(invoice(), request(1000))
    expect(() => assertTransactionUpdate(t, { ...t, status: 'Dibatalkan', cancellationReason: 'QA' })).toThrow('pembayaran aktif')
    expect(() => assertTransactionUpdate(invoice(), { ...invoice(), status: 'Dibatalkan' })).toThrow('Alasan')
    const cancelled = { ...invoice(), status: 'Dibatalkan' as const, cancellationReason: 'Salah nota' }
    expect(() => assertTransactionUpdate(invoice(), cancelled)).not.toThrow()
    expect(() => appendPayment(cancelled, request(1))).toThrow(); expect(() => assertTransactionUpdate(cancelled, invoice())).toThrow('baca saja')
    expect(financialReport([cancelled], () => true).rows).toHaveLength(0)
    expect(createReceiptDocument(cancelled, demoSettings).status).toBe('DIBATALKAN')
  })
  it('trash menjaga data/status; final tidak dapat dihapus permanen', () => {
    const t = invoice(); expect(() => moveToTrash(t)).toThrow('Alasan'); expect(() => moveToTrash(appendPayment(t, request(1)), 'QA')).toThrow('pembayaran aktif')
    const archived = moveToTrash({ ...t, status: 'Dibatalkan' }, 'QA')
    expect(() => assertCanPurge(archived)).toThrow('hanya untuk draft')
    const restored = restoreFromTrash(archived); expect(restored).toMatchObject({ id: t.id, status: 'Dibatalkan', items: t.items, payments: [] })
    expect(restoreFromTrash(restored)).toEqual(restored)
  })
  it('laporan lintas bulan membedakan penerimaan kas dari pelunasan kelompok nota, termasuk CSV', () => {
    let t = { ...invoice(), items: [{ name: 'A4', quantity: 1, price: 100000 }] }
    t = appendPayment(t, request(30000)); t = appendPayment(t, { ...request(70000, 'jan'), payment: { ...request(70000, 'jan').payment, date: '2027-01-02T09:00:00Z' } })
    const dec = financialReport([t], date => date.startsWith('2026-12')), jan = financialReport([t], date => date.startsWith('2027-01'))
    expect(dec).toMatchObject({ amount: 100000, receipts: 30000, cohortPaid: 100000, debts: 0, settledRatio: 1 })
    expect(jan).toMatchObject({ amount: 0, receipts: 70000, cohortPaid: 0, debts: 0, settledRatio: 0 })
    expect(financialReportCsv(jan, 'Januari')).toContain('70000'); expect(financialReportCsv(jan, 'Januari')).not.toContain('"Nota","JC-')
  })
})
