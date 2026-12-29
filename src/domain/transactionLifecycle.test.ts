import { describe, expect, it } from 'vitest'
import type { Transaction } from './models'
import { isFinancialTransaction, isTrashed, moveToTrash, restoreFromTrash } from './transactionLifecycle'
import { summarize } from './calculations'
import { MockTransactionRepository } from '../repositories/mock/MockTransactionRepository'

const invoice = (): Transaction => ({ id: 'NC-TEST-DELETE', date: '2026-12-25T08:00:00Z', status: 'Menunggu', items: [{ name: 'Fotokopi A4', quantity: 10, price: 777 }], payments: [], discount: 0, customerId: 'school-test', customer: 'Sekolah QA' })
describe('Soft delete dan pemulihan transaksi', () => {
  it('menjaga snapshot, identitas, tanggal/status dan mengeluarkan piutang dari ringkasan', () => {
    const original = invoice()
    const trash = moveToTrash(original, '  salah input  ')
    expect(trash.items).toEqual(original.items)
    expect(original.deletedAt).toBeUndefined()
    expect(trash.deletionReason).toBe('salah input')
    expect(isTrashed(trash)).toBe(true)
    expect(isFinancialTransaction(trash)).toBe(false)
    expect(summarize([trash], 'all', new Date()).value).toBe(0)
    expect(summarize([trash], 'all', new Date()).debt).toBe(0)
    const restored = restoreFromTrash(trash)
    expect(restored.id).toBe(original.id)
    expect(restored.date).toBe(original.date)
    expect(restored.customerId).toBe(original.customerId)
    expect(restored.status).toBe(original.status)
    expect(summarize([restored], 'all', new Date()).debt).toBe(7770)
    expect(restoreFromTrash(restored)).toEqual(restored)
    expect(moveToTrash(trash)).toEqual(trash)
  })
  it('menolak pembayaran aktif termasuk nominal nol, menerima pembayaran yang dibatalkan', () => {
    const original = invoice()
    for (const amount of [0, 1000, 7770]) expect(() => moveToTrash({ ...original, payments: [{ id: 'p', date: original.date, method: 'Tunai', amount }] })).toThrow('pembayaran aktif')
    const cancelled: Transaction = { ...original, status: 'Dibatalkan', payments: [{ id: 'p', date: original.date, method: 'Tunai', amount: 1000, cancelled: true }] }
    expect(restoreFromTrash(moveToTrash(cancelled,'QA')).status).toBe('Dibatalkan')
    expect(restoreFromTrash(moveToTrash(cancelled,'QA')).payments).toEqual(cancelled.payments)
    expect(isFinancialTransaction(restoreFromTrash(moveToTrash(cancelled,'QA')))).toBe(false)
    expect(moveToTrash({ ...original, draft: true }).deletedAt).toBeTruthy()
  })
  it('mock menolak edit terselubung, purge tanpa trash/salah konfirmasi dan penggunaan ulang ID', () => {
    const repository = new MockTransactionRepository()
    const t = {...invoice(),draft:true}
    repository.save(t)
    expect(() => repository.purgeFromTrash(t.id, t.id)).toThrow('Tempat Sampah')
    repository.moveToTrash(t.id)
    expect(() => repository.save(t)).toThrow('terhapus')
    expect(() => repository.purgeFromTrash(t.id, 'SALAH')).toThrow('tidak cocok')
    repository.restoreFromTrash(t.id)
    expect(repository.list().filter(row => row.id === t.id)).toHaveLength(1)
    repository.moveToTrash(t.id)
    repository.purgeFromTrash(t.id, t.id)
    expect(repository.list().find(row => row.id === t.id)).toBeUndefined()
    expect(() => repository.save(t)).toThrow('terhapus')
    expect(() => repository.restoreFromTrash(t.id)).toThrow('tidak ditemukan')
  })
})
